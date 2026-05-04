import { Injectable } from '@nestjs/common';
import { DataSource } from 'typeorm';

@Injectable()
export class ExtractRepository {
  constructor(private dataSource: DataSource) {}

  async getExtract(investorId: number): Promise<
    Array<{
      data: string;
      valor: number;
      rodada: string;
      status: string;
    }>
  > {
    const result = await this.dataSource.query(
      `
      SELECT
        td.date        AS "data",
        td.value       AS "valor",
        tir.round      AS "rodada",
        'deposit'      AS "status"
      FROM investor.tb_deposit td
      LEFT JOIN investor.tb_investment_round tir ON tir.id = td.round_id
      WHERE td.investor_id = $1
      UNION ALL
      SELECT
        tw.date        AS "data",
        tw.value       AS "valor",
        tir.round      AS "rodada",
        ts.status      AS "status"
      FROM investor.tb_withdraw tw
      LEFT JOIN investor.tb_investment_round tir ON tir.id = tw.round_id
      LEFT JOIN investor.tb_status ts ON ts.id = tw.status_id
      WHERE tw.investor_id = $1 and tw.status_id in (1, 3)
      ORDER BY "data" desc;
    `,
      [investorId],
    );

    return result.map((row) => ({
      data: row.data,
      valor: Number(row.valor),
      rodada: row.rodada,
      status: row.status,
    }));
  }
}
