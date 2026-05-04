import { Injectable } from '@nestjs/common';
import { Deposit } from 'src/entities/deposit.entity';
import { DataSource, Repository } from 'typeorm';
import { CreateDepositDto } from './dto/create-deposit.dto';

@Injectable()
export class DepositRepository extends Repository<Deposit> {
  constructor(private dataSource: DataSource) {
    super(Deposit, dataSource.createEntityManager());
  }

  async getTotalByInvestorId(investorId: number): Promise<number> {
    const result = await this.createQueryBuilder('td')
      .select('SUM(td.value)', 'total')
      .where('td.investor_id = :investorId', { investorId })
      .getRawOne();

    return Number(result.total ?? 0);
  }

  async getMonthlyStatsByInvestorId(investorId: number): Promise<{
    resultado_total: number;
  }> {
    const result = await this.dataSource.query(
      `
      SELECT 
          ROUND((total_value * total_return / 100)::numeric, 2) AS resultado_total
      FROM (
          SELECT 
              SUM(td.value) AS total_value,
              SUM(td.monthly_return) AS total_return
          FROM investor.tb_deposit td
          WHERE td.investor_id = $1
            AND td.date >= DATE_TRUNC('month', CURRENT_DATE)
            AND td.date < DATE_TRUNC('month', CURRENT_DATE) + INTERVAL '1 month'
      ) t;
    `,
      [investorId],
    );

    return {
      resultado_total: Number(result[0]?.resultado_total ?? 0),
    };
  }

  async profitabilityPercentMonth(investorId: number): Promise<string> {
    const result = await this.createQueryBuilder('td')
      .select('td.monthly_return', 'monthly_return')
      .where('td.investor_id = :investorId', { investorId })
      .andWhere("td.date >= DATE_TRUNC('month', CURRENT_DATE)")
      .andWhere(
        "td.date < DATE_TRUNC('month', CURRENT_DATE) + INTERVAL '1 month'",
      )
      .orderBy('td.date', 'DESC')
      .limit(1)
      .getRawOne();
    return `${Number(result?.monthly_return ?? 0).toFixed(2)}%`;
  }

  async profitabilityPercentTotal(investorId: number): Promise<string> {
    const result = await this.createQueryBuilder('td')
      .select('SUM(td.monthly_return)', 'total')
      .where('td.investor_id = :investorId', { investorId })
      .getRawOne();
    return `${Number(result?.total ?? 0).toFixed(2)}%`;
  }

  async profitTotal(investorId: number): Promise<number> {
    const result = await this.dataSource.query(
      `
      SELECT 
          ROUND((total_value * total_return / 100)::numeric, 2) AS resultado_total
      FROM (
          SELECT 
              SUM(td.value) AS total_value,
              SUM(td.monthly_return) AS total_return
          FROM investor.tb_deposit td
          WHERE td.investor_id = $1
      ) t;
    `,
      [investorId],
    );

    return Number(result[0]?.resultado_total ?? 0);
  }

  async profitTotalByRound(investorId: number): Promise<
    Array<{
      round_id: number;
      total_value: number;
      total_return: number;
      resultado_total: number;
    }>
  > {
    const result = await this.dataSource.query(
      `SELECT 
        td.round_id,
        SUM(td.value) AS total_value,
        SUM(td.monthly_return) AS total_return,
        COALESCE(
            ROUND((SUM(td.value) * SUM(td.monthly_return) / 100)::numeric, 2),
            0
        ) AS resultado_total
      FROM investor.tb_deposit td
      WHERE td.investor_id = $1
      GROUP BY td.round_id
      ORDER BY td.round_id;
    `,
      [investorId],
    );

    return result.map((row) => ({
      round_id: Number(row.round_id),
      total_value: Number(row.total_value ?? 0),
      total_return: Number(row.total_return ?? 0),
      resultado_total: Number(row.resultado_total ?? 0),
    }));
  }
}
