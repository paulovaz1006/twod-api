import { MigrationInterface, QueryRunner } from 'typeorm';

export class CreateFinanceMonthlyClosingTable1769990000001
  implements MigrationInterface
{
  name = 'CreateFinanceMonthlyClosingTable1769990000001';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      CREATE TABLE IF NOT EXISTS main_painel.tb_finance_manager_daily_closing (
        id BIGSERIAL PRIMARY KEY,
        user_id VARCHAR(150) NOT NULL,
        total_revenue NUMERIC(14,2) NOT NULL DEFAULT 0,
        total_investment NUMERIC(14,2) NOT NULL DEFAULT 0,
        total_profit NUMERIC(14,2) NOT NULL DEFAULT 0,
        total_commission NUMERIC(14,2) NOT NULL DEFAULT 0,
        roi_percentage NUMERIC(8,2) NOT NULL DEFAULT 0,
        reference_month DATE NOT NULL,
        created_at TIMESTAMP DEFAULT NOW(),
        updated_at TIMESTAMP DEFAULT NOW()
      );
    `);

    await queryRunner.query(`
      CREATE INDEX IF NOT EXISTS tb_finance_monthly_closing_user_id_idx
        ON main_painel.tb_finance_manager_daily_closing (user_id);
    `);

    await queryRunner.query(`
      CREATE INDEX IF NOT EXISTS tb_finance_monthly_closing_reference_month_idx
        ON main_painel.tb_finance_manager_daily_closing (reference_month);
    `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      DROP TABLE IF EXISTS main_painel.tb_finance_manager_daily_closing;
    `);
  }
}
