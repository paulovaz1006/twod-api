import { Injectable } from '@nestjs/common';
import { DataSource } from 'typeorm';

type CardMetricsRow = {
  avg_cpc: number | null;
  avg_ctr: number | null;
  avg_roi: number | null;
  total_investment: number | null;
  avg_ecpm: number | null;
  total_revenue: number | null;
  total_profit: number | null;
};

type RoiByDateRow = {
  date: string;
  roi: number | null;
};

type RevenueByDomainRow = {
  date: string;
  domain: string;
  revenue: number | null;
};

type TableRow = {
  domain: string;
  revenue: number | null;
  investment: number | null;
  profit: number | null;
  active_view: number | null;
  roi: number | null;
  cpc: number | null;
  ctr: number | null;
  ecpm: number | null;
  impressions: number | null;
};

@Injectable()
export class DashboardRepository {
  constructor(private readonly dataSource: DataSource) {}

  async getCardMetrics(
    startDate: string,
    endDate: string,
    domains?: string[],
  ): Promise<CardMetricsRow> {
    if (domains && domains.length === 0) {
      return {
        avg_cpc: 0,
        avg_ctr: 0,
        avg_roi: 0,
        total_investment: 0,
        avg_ecpm: 0,
        total_revenue: 0,
        total_profit: 0,
      };
    }

    const domainFilter = domains ? 'and trcm.domain = any($3)' : '';
    const params = domains
      ? [startDate, endDate, domains]
      : [startDate, endDate];
    const query = `
      select
        avg(trcm.cpc) as avg_cpc,
        avg(trcm.ctr) as avg_ctr,
        avg(trcm.roi) as avg_roi,
        sum(trcm.investment) as total_investment,
        avg(trcm.ecpm) as avg_ecpm,
        sum(trcm.revenue) as total_revenue,
        sum(trcm.profit) - (sum(trcm.profit) * 0.10) as total_profit
      from main_painel.tb_reports_campagins_metrics trcm
      where trcm.date_report >= $1
        and trcm.date_report <= $2
        ${domainFilter}
    `;
    const rows = await this.dataSource.query(query, params);
    return rows?.[0] ?? {};
  }

  async getRoiByDate(
    startDate: string,
    endDate: string,
    domains?: string[],
  ): Promise<RoiByDateRow[]> {
    if (domains && domains.length === 0) {
      return [];
    }

    const domainFilter = domains ? 'and trcm.domain = ANY($3)' : '';
    const params = domains
      ? [startDate, endDate, domains]
      : [startDate, endDate];
    const query = `
      select
        trcm.date_report::date as date,
        avg(trcm.roi) as roi
      from main_painel.tb_reports_campagins_metrics trcm
      where trcm.date_report >= $1
        and trcm.date_report <= $2
        ${domainFilter}
      group by trcm.date_report
      order by trcm.date_report asc;
    `;

    return this.dataSource.query(query, params);
  }

  async getRevenueByDomainByDate(
    startDate: string,
    endDate: string,
    domains?: string[],
  ): Promise<RevenueByDomainRow[]> {
    if (domains && domains.length === 0) {
      return [];
    }

    const domainFilter = domains ? 'and trcm.domain = ANY($3)' : '';
    const params = domains
      ? [startDate, endDate, domains]
      : [startDate, endDate];
    const query = `
      with countries_agg as (
        select
          trccm.post_report_id,
          sum(trccm.revenue) as revenue
        from main_painel.tb_reports_countries_campagins_metrics trccm
        where trccm.date_report >= $1
          and trccm.date_report <= $2
        group by trccm.post_report_id
      )
      select
        trcm.date_report::date as date,
        trcm.domain,
        sum(coalesce(ca.revenue, 0)) as revenue
      from main_painel.tb_reports_campagins_metrics trcm
      left join countries_agg ca
        on ca.post_report_id = trcm.id
      where trcm.date_report >= $1
        and trcm.date_report <= $2
        ${domainFilter}
      group by trcm.date_report, trcm.domain
      order by trcm.date_report asc, trcm.domain asc;
    `;

    return this.dataSource.query(query, params);
  }

  async getTableByDomain(
    startDate: string,
    endDate: string,
    domains?: string[],
  ): Promise<TableRow[]> {
    if (domains && domains.length === 0) {
      return [];
    }

    const domainFilter = domains ? 'and trcm.domain = ANY($3)' : '';
    const params = domains
      ? [startDate, endDate, domains]
      : [startDate, endDate];
    const isSingleDay = startDate === endDate;
    const query = `
      with countries_agg as (
        select
          trccm.post_report_id,
          trccm.date_report,
          trccm.country,
          sum(trccm.revenue) as revenue,
          sum(trccm.investment) as investment,
          sum(trccm.impressions) as impressions,
          avg(trccm.cpc) as cpc,
          avg(trccm.ctr) as ctr,
          avg(trccm.ecpm) as ecpm
        from main_painel.tb_reports_countries_campagins_metrics trccm
        where trccm.date_report >= $1
          and trccm.date_report <= $2
        group by trccm.post_report_id, trccm.date_report, trccm.country
      ),

      domain_totals as (
        select
          trcm.domain,
          ${isSingleDay ? 'trcm.date_report,' : ''}
          sum(coalesce(ca.revenue, 0)) as revenue,
          sum(coalesce(ca.investment, 0)) as investment,
          sum(coalesce(ca.impressions, 0)) as impressions,
          avg(coalesce(ca.cpc, 0)) as cpc,
          avg(coalesce(ca.ctr, 0)) as ctr,
          avg(coalesce(ca.ecpm, 0)) as ecpm
        from main_painel.tb_reports_campagins_metrics trcm
        left join countries_agg ca
          on ca.post_report_id = trcm.id
          and ca.date_report = trcm.date_report
        where trcm.date_report >= $1
          and trcm.date_report <= $2
          ${domainFilter}
        group by trcm.domain${isSingleDay ? ', trcm.date_report' : ''}
      )

      select
        domain,
        ${isSingleDay ? 'date_report,' : ''}
        revenue,
        investment,

        (revenue - investment) as profit,

        (revenue - investment) * 0.1 as active_view,

        case
          when investment = 0 then 0
          else ((revenue - investment) * 0.9 / investment) * 100
        end as roi,

        cpc,
        ctr,
        ecpm,
        impressions

      from domain_totals
      order by domain asc${isSingleDay ? ', date_report asc' : ''};
    `;

    return this.dataSource.query(query, params);
  }

  async getGraphicByDomain(
    startDate: string,
    endDate: string,
    domains?: string[],
  ): Promise<any[]> {
    if (domains && domains.length === 0) {
      return [];
    }

    const domainFilter = domains ? 'and trcm.domain = ANY($3)' : '';
    const params = domains
      ? [startDate, endDate, domains]
      : [startDate, endDate];
    const query = `
        with countries_agg as (
          select
            trccm.post_report_id,
            trccm.date_report,
            trccm.country,
            sum(trccm.revenue) as revenue,
            sum(trccm.investment) as investment,
            sum(trccm.impressions) as impressions,
            avg(trccm.cpc) as cpc,
            avg(trccm.ctr) as ctr,
            avg(trccm.ecpm) as ecpm
          from main_painel.tb_reports_countries_campagins_metrics trccm
          where trccm.date_report >= $1
            and trccm.date_report <= $2
          group by trccm.post_report_id, trccm.date_report, trccm.country
        ),

        domain_totals as (
          select
            trcm.domain,
            trcm.date_report,
            sum(coalesce(ca.revenue, 0)) as revenue,
            sum(coalesce(ca.investment, 0)) as investment,
            sum(coalesce(ca.impressions, 0)) as impressions,
            avg(coalesce(ca.cpc, 0)) as cpc,
            avg(coalesce(ca.ctr, 0)) as ctr,
            avg(coalesce(ca.ecpm, 0)) as ecpm
          from main_painel.tb_reports_campagins_metrics trcm
          left join countries_agg ca
            on ca.post_report_id = trcm.id
            and ca.date_report = trcm.date_report
          where trcm.date_report >= $1
            and trcm.date_report <= $2
            ${domainFilter}
          group by trcm.domain, trcm.date_report
        )

        select
          domain,
          date_report,
          revenue,
          investment,

          -- lucro sem desconto de active view
          (revenue - investment) as profit,

          -- active view (10% do lucro bruto)
          (revenue - investment) * 0.1 as active_view,

          -- ROI correto
          case
            when investment = 0 then 0
            else ((revenue - investment) * 0.9 / investment) * 100
          end as roi,

          cpc,
          ctr,
          ecpm,
          impressions

        from domain_totals
        order by domain asc, date_report asc;
    `;

    return this.dataSource.query(query, params);
  }
}
