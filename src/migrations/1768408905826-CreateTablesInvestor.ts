import { MigrationInterface, QueryRunner } from 'typeorm';

export class CreateInvestorSchemaAndTables1700000000000
  implements MigrationInterface
{
  name = 'CreateInvestorSchemaAndTables1700000000000';

  public async up(queryRunner: QueryRunner): Promise<void> {
    // Schema
    await queryRunner.query(`
      CREATE SCHEMA IF NOT EXISTS investor;
    `);

    // tb_investor
    await queryRunner.query(`
      CREATE TABLE IF NOT EXISTS  investor.tb_investor (
        id serial4 NOT NULL,
        cpf varchar(20),
        "name" varchar(255) NOT NULL,
        is_active bool NOT NULL DEFAULT true,
        created_at timestamp NOT NULL DEFAULT now(),
        updated_at timestamp NOT NULL DEFAULT now(),
        email text,
        "password" text,
        CONSTRAINT tb_investor_pkey PRIMARY KEY (id)
      );
    `);

    // tb_bank_accounts
    await queryRunner.query(`
      CREATE TABLE IF NOT EXISTS  investor.tb_bank_accounts (
        id serial4 NOT NULL,
        bank varchar(100) NOT NULL,
        agency varchar(50) NOT NULL,
        account varchar(50) NOT NULL,
        pix varchar(255),
        investor_id int4 NOT NULL,
        created_at timestamp DEFAULT CURRENT_TIMESTAMP,
        updated_at timestamp DEFAULT CURRENT_TIMESTAMP,
        CONSTRAINT tb_bank_accounts_pkey PRIMARY KEY (id)
      );
    `);

    // tb_investment_round
    await queryRunner.query(`
      CREATE TABLE IF NOT EXISTS investor.tb_investment_round (
        id serial4 NOT NULL,
        round text NOT NULL,
        CONSTRAINT tb_investment_round_pkey PRIMARY KEY (id)
      );
    `);

    // tb_status
    await queryRunner.query(`
      CREATE TABLE IF NOT EXISTS investor.tb_status (
        id serial4 NOT NULL,
        status text NOT NULL,
        "type" text NOT NULL,
        created_at timestamp DEFAULT now(),
        updated_at timestamp DEFAULT now(),
        CONSTRAINT tb_status_pkey PRIMARY KEY (id)
      );
    `);

    // tb_type_extract
    await queryRunner.query(`
      CREATE TABLE IF NOT EXISTS investor.tb_type_extract (
        id serial4 NOT NULL,
        "type" text NOT NULL,
        CONSTRAINT tb_type_extract_pkey PRIMARY KEY (id)
      );
    `);

    // tb_type_investor
    await queryRunner.query(`
      CREATE TABLE IF NOT EXISTS investor.tb_type_investor (
        id serial4 NOT NULL,
        "type" text NOT NULL,
        CONSTRAINT tb_type_investor_pkey PRIMARY KEY (id)
      );
    `);

    // tb_company
    await queryRunner.query(`
      CREATE TABLE IF NOT EXISTS investor.tb_company (
        id uuid NOT NULL DEFAULT gen_random_uuid(),
        "name" text NOT NULL,
        cnpj varchar(20) NOT NULL,
        created_at timestamp DEFAULT now(),
        updated_at timestamp DEFAULT now(),
        investor_id int4,
        CONSTRAINT tb_company_pkey PRIMARY KEY (id),
        CONSTRAINT fk_company_investor
          FOREIGN KEY (investor_id)
          REFERENCES investor.tb_investor(id)
          ON DELETE SET NULL
          ON UPDATE CASCADE
      );
    `);

    // tb_deposit
    await queryRunner.query(`
      CREATE TABLE IF NOT EXISTS investor.tb_deposit (
        id uuid NOT NULL DEFAULT gen_random_uuid(),
        value numeric(12, 2) NOT NULL,
        "date" timestamp NOT NULL,
        status_id int4,
        round_id int4,
        investor_id int4,
        monthly_return float8,
        CONSTRAINT tb_deposit_pkey PRIMARY KEY (id),
        CONSTRAINT fk_deposit_investor
          FOREIGN KEY (investor_id)
          REFERENCES investor.tb_investor(id),
        CONSTRAINT fk_deposit_round
          FOREIGN KEY (round_id)
          REFERENCES investor.tb_investment_round(id),
        CONSTRAINT fk_deposit_status
          FOREIGN KEY (status_id)
          REFERENCES investor.tb_status(id)
      );
    `);

    // tb_extract
    await queryRunner.query(`
      CREATE TABLE IF NOT EXISTS investor.tb_extract (
        id serial4 NOT NULL,
        investor_id int4,
        invoice text,
        round_id int4,
        type_id int4,
        value numeric(18, 2),
        "date" timestamp DEFAULT now(),
        created_at timestamp DEFAULT now(),
        updated_at timestamp DEFAULT now(),
        CONSTRAINT tb_extract_pkey PRIMARY KEY (id),
        CONSTRAINT fk_extract_investor
          FOREIGN KEY (investor_id)
          REFERENCES investor.tb_investor(id)
          ON DELETE SET NULL
          ON UPDATE CASCADE,
        CONSTRAINT fk_extract_round
          FOREIGN KEY (round_id)
          REFERENCES investor.tb_investment_round(id)
          ON DELETE SET NULL
          ON UPDATE CASCADE
      );
    `);

    // tb_withdraw
    await queryRunner.query(`
      CREATE TABLE IF NOT EXISTS investor.tb_withdraw (
        id serial4 NOT NULL,
        value numeric(12, 2) NOT NULL,
        "date" date NOT NULL,
        status_id int4 NOT NULL,
        round_id int4 NOT NULL,
        investor_id int4,
        created_at timestamp DEFAULT now(),
        updated_at timestamp DEFAULT now(),
        CONSTRAINT tb_withdraw_pkey PRIMARY KEY (id),
        CONSTRAINT fk_withdraw_investor
          FOREIGN KEY (investor_id)
          REFERENCES investor.tb_investor(id),
        CONSTRAINT fk_withdraw_round
          FOREIGN KEY (round_id)
          REFERENCES investor.tb_investment_round(id),
        CONSTRAINT fk_withdraw_status
          FOREIGN KEY (status_id)
          REFERENCES investor.tb_status(id)
      );
    `);

    // tb_monthly_result
    await queryRunner.query(`
      CREATE TABLE IF NOT EXISTS investor.tb_monthly_result (
        id serial4 NOT NULL,
        "date" date NOT NULL,
        initial_value numeric(18, 2) NOT NULL,
        profitability numeric(10, 4) NOT NULL,
        profit numeric(18, 2) NOT NULL,
        withdraw_id int4,
        round_id int4,
        investor_id int4,
        CONSTRAINT tb_monthly_result_pkey PRIMARY KEY (id),
        CONSTRAINT fk_mr_investor
          FOREIGN KEY (investor_id)
          REFERENCES investor.tb_investor(id)
          ON DELETE SET NULL
          ON UPDATE CASCADE,
        CONSTRAINT fk_mr_round
          FOREIGN KEY (round_id)
          REFERENCES investor.tb_investment_round(id)
          ON DELETE SET NULL
          ON UPDATE CASCADE,
        CONSTRAINT fk_mr_withdraw
          FOREIGN KEY (withdraw_id)
          REFERENCES investor.tb_withdraw(id)
          ON DELETE SET NULL
          ON UPDATE CASCADE
      );
    `);

    // tb_net_worth_evolution
    await queryRunner.query(`
      CREATE TABLE IF NOT EXISTS investor.tb_net_worth_evolution (
        id serial4 NOT NULL,
        "date" date NOT NULL,
        value numeric(18, 2) NOT NULL,
        profit numeric(18, 2) NOT NULL,
        withdraw_id int4,
        investor_id int4,
        CONSTRAINT tb_net_worth_evolution_pkey PRIMARY KEY (id),
        CONSTRAINT fk_nwe_investor
          FOREIGN KEY (investor_id)
          REFERENCES investor.tb_investor(id),
        CONSTRAINT fk_nwe_withdraw
          FOREIGN KEY (withdraw_id)
          REFERENCES investor.tb_withdraw(id)
      );
    `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `DROP TABLE IF EXISTS investor.tb_net_worth_evolution`,
    );
    await queryRunner.query(`DROP TABLE IF EXISTS investor.tb_monthly_result`);
    await queryRunner.query(`DROP TABLE IF EXISTS investor.tb_withdraw`);
    await queryRunner.query(`DROP TABLE IF EXISTS investor.tb_extract`);
    await queryRunner.query(`DROP TABLE IF EXISTS investor.tb_deposit`);
    await queryRunner.query(`DROP TABLE IF EXISTS investor.tb_company`);
    await queryRunner.query(`DROP TABLE IF EXISTS investor.tb_type_investor`);
    await queryRunner.query(`DROP TABLE IF EXISTS investor.tb_type_extract`);
    await queryRunner.query(`DROP TABLE IF EXISTS investor.tb_status`);
    await queryRunner.query(
      `DROP TABLE IF EXISTS investor.tb_investment_round`,
    );
    await queryRunner.query(`DROP TABLE IF EXISTS investor.tb_bank_accounts`);
    await queryRunner.query(`DROP TABLE IF EXISTS investor.tb_investor`);
    await queryRunner.query(`DROP SCHEMA IF EXISTS investor`);
  }
}
