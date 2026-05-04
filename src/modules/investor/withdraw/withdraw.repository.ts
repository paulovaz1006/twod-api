import { Injectable } from '@nestjs/common';
import { Withdraw } from 'src/entities/withdraw.entity';
import { DataSource, Repository } from 'typeorm';

@Injectable()
export class WithdrawRepository extends Repository<Withdraw> {
  constructor(private dataSource: DataSource) {
    super(Withdraw, dataSource.createEntityManager());
  }

  async getTotalByInvestorIdAndStatus(
    investorId: number,
    statusIds: number[] = [2], // default: status_id IN (2)
  ): Promise<number> {
    const result = await this.createQueryBuilder('tw')
      .select('SUM(tw.value)', 'total')
      .where('tw.investor_id = :investorId', { investorId })
      .andWhere('tw.status_id IN (:...statusIds)', { statusIds })
      .getRawOne();

    return Number(result.total ?? 0);
  }

  async totalWithdrawAvailable(
    investorId: number,
    statusId: number = 2,
  ): Promise<number> {
    const result = await this.createQueryBuilder('tw')
      .select('SUM(tw.value)', 'total')
      .where('tw.investor_id = :investorId', { investorId })
      .andWhere('tw.status_id = :statusId', { statusId })
      .getRawOne();

    return Number(result.total ?? 0);
  }

  async totalWithdraw(
    investorId: number,
    statusId: number = 3,
  ): Promise<number> {
    const result = await this.createQueryBuilder('tw')
      .select('SUM(tw.value)', 'total')
      .where('tw.investor_id = :investorId', { investorId })
      .andWhere('tw.status_id = :statusId', { statusId })
      .getRawOne();

    return Number(result.total ?? 0);
  }

  async totalRoundWithdraw(
    investorId: number,
    roundId: number,
    statusId: number = 2,
  ): Promise<{ valor_disponivel: number; total: number; retirada: number }> {
    const result = await this.dataSource.query(
      `
      SELECT
        total - retirada AS valor_disponivel,
        total,
        retirada
      FROM (
        SELECT
          COALESCE((
            SELECT SUM(td.value)
            FROM investor.tb_deposit td
            LEFT JOIN investor.tb_status ts ON ts.id = td.status_id
            WHERE td.investor_id = $1
              AND td.round_id = $2
              AND td.status_id = 1
          ), 0) AS total,

          COALESCE((
            SELECT SUM(tw.value)
            FROM investor.tb_withdraw tw
            LEFT JOIN investor.tb_status ts ON ts.id = tw.status_id
            WHERE tw.investor_id = $1
              AND tw.round_id = $2
              AND tw.status_id != $3
              AND ts.type = 'withdraw'
          ), 0) AS retirada
      ) t;
      `,
      [investorId, roundId, statusId],
    );
    return result[0];
  }

  async getWithdrawalsStats(): Promise<{
    total_withdrawals: number;
    total_value: number;
    pending_approval: number;
  }> {
    const result = await this.dataSource.query(
      `
      SELECT 
        COUNT(*) AS total_withdrawals,
        COALESCE(SUM(tw.value), 0) AS total_value,
        COUNT(*) FILTER (WHERE tw.status_id = 1) AS pending_approval
      FROM investor.tb_withdraw tw
    `,
    );

    return {
      total_withdrawals: Number(result[0]?.total_withdrawals ?? 0),
      total_value: Number(result[0]?.total_value ?? 0),
      pending_approval: Number(result[0]?.pending_approval ?? 0),
    };
  }

  async getWithdrawalsList(idInvestor?: number): Promise<
    Array<{
      id: number;
      date: string;
      investor: string;
      value: number;
      reference: string;
      status: string;
      createdAt: string;
      account: string;
      agency: string;
      bank: string;
      pix: string;
    }>
  > {
    const params = idInvestor ? [idInvestor] : [];
    const whereClause = idInvestor
      ? "where ts.type = 'withdraw' and ti.id = $1"
      : "where ts.type = 'withdraw'";

    const result = await this.dataSource.query(
      `
      select 
        tw."id" as id,
        tw."date" as date,
        ti."name" as investor,
        tw.value as value,
        tir.round as reference,
        ts.status as status,
        tw.created_at as createdAt,
        tba.account as account,
        tba.agency as agency,
        tba.bank as bank,
        tba.pix as pix
      from investor.tb_investor ti
      left join investor.tb_withdraw tw on tw.investor_id = ti.id
      left join investor.tb_investment_round tir on tir.id = tw.round_id
      left join investor.tb_status ts on ts.id = tw.status_id
      inner join investor.tb_bank_accounts tba on ti.id = tba.investor_id
      ${whereClause}
      order by
      case
          when ts.id = 4 then 0
          else 1
        end,
        tw."date" desc;
    `,
      params,
    );
    return result.map((row) => ({
      id: Number(row.id),
      date: row.date,
      investor: row.investor,
      value: Number(row.value),
      reference: row.reference,
      status: row.status,
      createdAt: row.createdat,
      account: row.account,
      agency: row.agency,
      bank: row.bank,
      pix: row.pix,
    }));
  }
}
