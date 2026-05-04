import { Injectable } from '@nestjs/common';
import { DataSource, Repository } from 'typeorm';
import { Deposit } from 'src/entities/deposit.entity';

@Injectable()
export class MainPainelRepository extends Repository<Deposit> {
  constructor(private dataSource: DataSource) {
    super(Deposit, dataSource.createEntityManager());
  }

  async getMonthlyReport(investorId: number | string): Promise<
    Array<{
      mes: string;
      valor_inicial: number;
      rentabilidade: number;
      lucro_do_mes: number;
      retiradas: number;
      valor_final: number;
    }>
  > {
    const result = await this.dataSource.query(
      `
      SELECT 
          INITCAP(TO_CHAR(td.date, 'Month')) || '-' || TO_CHAR(td.date, 'YYYY') AS mes,
          SUM(td.value) AS "Valor inicial",
          SUM(td.monthly_return) AS "Rentabilidade (%)",
          ROUND(
              (SUM(td.value) * SUM(td.monthly_return) / 100)::numeric,
              2
          ) AS "Lucro do mês",
          COALESCE(tw.total_withdraw, 0) AS "Retiradas",
          ROUND(
              (
                  SUM(td.value)
                  + (SUM(td.value) * SUM(td.monthly_return) / 100)
                  - COALESCE(tw.total_withdraw, 0)
              )::numeric,
              2
          ) AS "Valor final"
      FROM investor.tb_deposit td
      LEFT JOIN (
          SELECT 
              investor_id,
              SUM(value) AS total_withdraw
          FROM investor.tb_withdraw
          GROUP BY investor_id
      ) tw ON tw.investor_id = td.investor_id
      WHERE td.investor_id = $1
      GROUP BY 
          mes,
          INITCAP(TO_CHAR(td.date, 'Month')),
          TO_CHAR(td.date, 'YYYY'),
          tw.total_withdraw
      ORDER BY mes;
      `,
      [investorId],
    );

    return result.map((row) => ({
      mes: row.mes,
      valor_inicial: Number(row['Valor inicial'] ?? 0),
      rentabilidade: Number(row['Rentabilidade (%)'] ?? 0),
      lucro_do_mes: Number(row['Lucro do mês'] ?? 0),
      retiradas: Number(row['Retiradas'] ?? 0),
      valor_final: Number(row['Valor final'] ?? 0),
    }));
  }

  async getPatrimonyEvolution(investorId: number | string): Promise<
    Array<{
      mes: string;
      evolucao_patrimonial: number;
      lucro: number;
      retiradas: number;
      acumulado: number;
    }>
  > {
    const result = await this.dataSource.query(
      `
      WITH base AS (
          SELECT 
              DATE_TRUNC('month', td.date) AS mes_ordem,
              INITCAP(TO_CHAR(td.date, 'Month')) || '-' || TO_CHAR(td.date, 'YYYY') AS mes,
              SUM(td.value) AS valor_mes,
              ROUND(
                  (SUM(td.value) * SUM(td.monthly_return) / 100)::numeric,
                  2
              ) AS lucro_mes
          FROM investor.tb_deposit td
          WHERE td.investor_id = $1
          GROUP BY mes_ordem, mes
      ),
      retiradas AS (
          SELECT
              DATE_TRUNC('month', date) AS mes_ordem,
              SUM(value) AS retirada_mes
          FROM investor.tb_withdraw
          WHERE investor_id = $1
          GROUP BY mes_ordem
      ),
      acumulado AS (
          SELECT
              b.mes_ordem,
              b.mes,
              b.lucro_mes,
              SUM(b.valor_mes + b.lucro_mes)
                  OVER (ORDER BY b.mes_ordem) AS total_com_lucro,
              SUM(COALESCE(r.retirada_mes, 0))
                  OVER (ORDER BY b.mes_ordem) AS total_retiradas
          FROM base b
          LEFT JOIN retiradas r ON r.mes_ordem = b.mes_ordem
      )
      SELECT
          mes,
          COALESCE(
              ROUND(
                  (total_com_lucro - total_retiradas)
                  - LAG(total_com_lucro - total_retiradas)
                      OVER (ORDER BY mes_ordem),
                  2
              ),
              0
          ) AS "Evolução patrimonial",
          lucro_mes AS "Lucro",
          total_retiradas AS "Retiradas",
          ROUND(
              total_com_lucro - total_retiradas,
              2
          ) AS "Acumulado"
      FROM acumulado
      ORDER BY mes_ordem;
      `,
      [investorId],
    );

    return result.map((row) => ({
      mes: row.mes,
      evolucao_patrimonial: Number(row['Evolução patrimonial'] ?? 0),
      lucro: Number(row['Lucro'] ?? 0),
      retiradas: Number(row['Retiradas'] ?? 0),
      acumulado: Number(row['Acumulado'] ?? 0),
    }));
  }

  async getProfiabilityMonthly(investorId: number | string) {
    const result = await this.dataSource.query(
      `
      SELECT 
          INITCAP(TO_CHAR(td.date, 'Month')) || '-' || TO_CHAR(td.date, 'YYYY') AS month,
          ROUND(
              AVG(td.monthly_return)::numeric,
              2
          ) AS "result"
      FROM investor.tb_deposit td
      WHERE td.investor_id = $1
      GROUP BY month
      ORDER BY month desc;
      `,
      [investorId],
    );

    return result.map((row) => ({
      month: row.month,
      result: Number(row['result'] ?? 0),
    }));
  }

  async getAccumulatedAssets(investorId: number | string): Promise<
    Array<{
      name: string;
      investido: number;
      acumulado: number;
    }>
  > {
    const result = await this.dataSource.query(
      `
      WITH monthly_data AS (
          SELECT 
              DATE_TRUNC('month', td.date) AS mes_ordem,
              TO_CHAR(td.date, 'YYYY-MM') AS mes,
              SUM(td.value) AS investido_mes,
              SUM(td.value + (td.value * td.monthly_return / 100)) AS valor_com_lucro
          FROM investor.tb_deposit td
          WHERE td.investor_id = $1
          GROUP BY mes_ordem, mes
      )
      SELECT 
          mes,
          ROUND(investido_mes::numeric, 2) AS "Investido",
          ROUND(
              SUM(valor_com_lucro) OVER (ORDER BY mes_ordem)::numeric,
              2
          ) AS "Acumulado"
      FROM monthly_data
      ORDER BY mes_ordem;
      `,
      [investorId],
    );

    return result.map((row) => ({
      name: row.mes,
      investment: Number(row['Investido'] ?? 0),
      accumulated: Number(row['Acumulado'] ?? 0),
    }));
  }
}
