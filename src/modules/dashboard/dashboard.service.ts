import { Injectable } from '@nestjs/common';
import { DashboardRepository } from './dashboard.repository';
type DateRange = {
  startDate: string;
  endDate: string;
};

@Injectable()
export class DashboardService {
  constructor(private readonly dashboardRepository: DashboardRepository) {}

  async getDashboardCards(
    startDate?: string,
    endDate?: string,
    domains?: string[],
  ) {
    const range = this.resolveDateRange(startDate, endDate, 30);
    const metrics = await this.dashboardRepository.getCardMetrics(
      range.startDate,
      range.endDate,
      domains,
    );
    const avgCpc = Number(metrics.avg_cpc);
    const avgCtr = Number(metrics.avg_ctr);
    const avgEcpm = Number(metrics.avg_ecpm);

    const totalInvestment = Number(metrics.total_investment);
    const totalRevenue = Number(metrics.total_revenue);

    // 10% Active View
    const activeView = totalRevenue * 0.1;

    // lucro real
    const totalProfit = totalRevenue - activeView - totalInvestment;

    // ROI
    const avgRoi =
      totalInvestment > 0 ? (totalProfit / totalInvestment) * 100 : 0;

    return [
      {
        key: 'cpc_medio',
        title: 'CPC Médio',
        value: this.round(avgCpc, 2),
        format: 'currency',
      },
      {
        key: 'ctr_medio',
        title: 'CTR Médio',
        value: this.round(avgCtr, 2),
        format: 'percent',
      },
      {
        key: 'roi_medio',
        title: 'ROI Médio',
        value: this.round(avgRoi, 2),
        format: 'percent',
      },
      {
        key: 'custo_total',
        title: 'Investimento Total',
        value: this.round(totalInvestment, 2),
        format: 'currency',
      },
      {
        key: 'cpm_medio',
        title: 'CPM Médio',
        value: this.round(avgEcpm, 2),
        format: 'currency',
      },
      {
        key: 'faturamento_total',
        title: 'Receita Total',
        value: this.round(totalRevenue, 2),
        format: 'currency',
      },
      {
        key: 'lucro',
        title: 'Lucro',
        value: this.round(totalProfit, 2),
        format: 'currency',
      },
    ];
  }

  formatDateBr(dateStr: string): string {
    const d = new Date(dateStr);
    const day = `${d.getDate()}`.padStart(2, '0');
    const month = `${d.getMonth() + 1}`.padStart(2, '0');
    const year = d.getFullYear();
    return `${day}/${month}/${year}`;
  }

  async getDashboardCharts(
    startDate?: string,
    endDate?: string,
    domains?: string[],
  ) {
    const range = this.resolveDateRange(startDate, endDate, 30);
    const getResultsGraphic = await this.dashboardRepository.getGraphicByDomain(
      range.startDate,
      range.endDate,
      domains,
    );

    console.log(getResultsGraphic);
    const listGraphics: {
      roi_historico: {
        key: string;
        title: string;
        type: string;
        labels: string[];
        series: Array<{ name: string; date: string; data: number }>;
      };
      comparativo_sites_lucro: {
        key: string;
        title: string;
        type: string;
        labels: string[];
        series: Array<{ name: string; date: string; data: number }>;
      };
      comparativo_sites_investimento_x_receita: {
        key: string;
        title: string;
        type: string;
        labels: string[];
        series: Array<{
          name: string;
          date: string;
          data: { revenue: number; investment: number };
        }>;
      };
    } = {
      roi_historico: {
        key: 'roi_historico',
        title: 'Historico ROI',
        type: 'area',
        labels: [],
        series: [],
      },
      comparativo_sites_lucro: {
        key: 'comparativo_sites_lucro',
        title: 'Comparativo de lucro',
        type: 'line',
        labels: [],
        series: [],
      },
      comparativo_sites_investimento_x_receita: {
        key: 'comparativo_sites_investimento_x_receita',
        title: 'Comparativo Receita x Investimento',
        type: 'line',
        labels: [],
        series: [],
      },
    };

    for (let i = 0; i < getResultsGraphic.length; i++) {
      const curr: {
        domain: string;
        revenue: number;
        investment: number;
        date_report: string;
      } = getResultsGraphic[i];
      console.log(getResultsGraphic[i]);
      const netRevenue = curr.revenue * 0.9;
      const profit = netRevenue - curr.investment;

      const roi = curr.investment > 0 ? (profit / curr.investment) * 100 : 0;

      const formattedDate = this.formatDateBr(curr.date_report);
      if (!listGraphics.roi_historico.labels.includes(formattedDate)) {
        listGraphics.roi_historico.labels.push(formattedDate);
      }
      listGraphics.roi_historico.series.push({
        name: curr.domain,
        date: formattedDate,
        data: Number(roi.toFixed(2)),
      });

      if (
        !listGraphics.comparativo_sites_lucro.labels.includes(formattedDate)
      ) {
        listGraphics.comparativo_sites_lucro.labels.push(formattedDate);
      }
      listGraphics.comparativo_sites_lucro.series.push({
        name: curr.domain,
        date: formattedDate,
        data: Number(profit.toFixed(2)),
      });

      if (
        !listGraphics.comparativo_sites_investimento_x_receita.labels.includes(
          formattedDate,
        )
      ) {
        listGraphics.comparativo_sites_investimento_x_receita.labels.push(
          formattedDate,
        );
      }

      listGraphics.comparativo_sites_investimento_x_receita.series.push({
        name: curr.domain,
        date: formattedDate,
        data: {
          revenue: Number(curr.revenue),
          investment: Number(curr.investment),
        },
      });
    }
    return listGraphics;
  }

  async getDashboardTable(
    startDate?: string,
    endDate?: string,
    domains?: string[],
  ) {
    const range = this.resolveDateRange(startDate, endDate, 30);
    const rows = await this.dashboardRepository.getTableByDomain(
      range.startDate,
      range.endDate,
      domains,
    );

    return rows.map((row) => {
      const revenue = this.toNumber(row.revenue);
      const investment = this.toNumber(row.investment);
      const managerProfit = this.toNumber((row as any).manager_profit || 0);

      // 🔹 10% Active View
      const activeValue = revenue * 0.1;

      // 🔹 Receita líquida após desconto
      const netRevenue = revenue - activeValue;

      // 🔹 Lucro real
      const profit = netRevenue - investment - managerProfit;

      // 🔹 ROI baseado no lucro real
      const roi = investment > 0 ? (profit / investment) * 100 : 0;

      return {
        domain: row.domain,
        revenue: this.round(revenue, 2),
        investment: this.round(investment, 2),
        active_view: this.round(activeValue, 2),
        profit: this.round(profit, 2),
        roi: this.round(roi, 2),
        cpc: this.round(this.toNumber(row.cpc), 2),
        ctr: this.round(this.toNumber(row.ctr), 2),
        ecpm: this.round(this.toNumber(row.ecpm), 2),
        impressions: this.toNumber(row.impressions),
      };
    });
  }

  private resolveDateRange(
    startDate?: string,
    endDate?: string,
    defaultDays = 30,
  ): DateRange {
    const end = this.parseDate(endDate) ?? new Date();
    const start =
      this.parseDate(startDate) ??
      new Date(new Date(end).setDate(end.getDate() - defaultDays));

    return {
      startDate: this.formatDate(start),
      endDate: this.formatDate(end),
    };
  }

  private parseDate(value?: string): Date | null {
    if (!value) return null;
    if (/^\d{4}-\d{2}-\d{2}$/.test(value)) {
      const [year, month, day] = value.split('-').map(Number);
      return new Date(year, month - 1, day);
    }
    const parsed = new Date(value);
    if (Number.isNaN(parsed.getTime())) return null;
    return parsed;
  }

  private formatDate(date: Date): string {
    const year = date.getFullYear();
    const month = `${date.getMonth() + 1}`.padStart(2, '0');
    const day = `${date.getDate()}`.padStart(2, '0');
    return `${year}-${month}-${day}`;
  }

  private buildDateSeries(startDate: string, endDate: string): string[] {
    const dates: string[] = [];
    const start = this.parseDate(startDate);
    const end = this.parseDate(endDate);
    if (!start || !end) return dates;
    const cursor = new Date(
      start.getFullYear(),
      start.getMonth(),
      start.getDate(),
    );
    const endLocal = new Date(end.getFullYear(), end.getMonth(), end.getDate());

    while (cursor <= endLocal) {
      dates.push(this.formatDate(cursor));
      cursor.setDate(cursor.getDate() + 1);
    }

    return dates;
  }

  private round(value: number, decimals = 2): number {
    const factor = 10 ** decimals;
    return Math.round(value * factor) / factor;
  }

  private toNumber(value: number | null | undefined): number {
    return Number(value ?? 0);
  }
}
