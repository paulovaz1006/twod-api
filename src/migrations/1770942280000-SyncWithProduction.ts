import { MigrationInterface, QueryRunner } from 'typeorm';

/**
 * Migration para equalizar o banco LOCAL com o schema de PRODUÇÃO.
 * Executar apenas contra o banco local (npm run migration:run com .env apontando para localhost).
 * NÃO executar contra produção.
 */
export class SyncWithProduction1770942280000 implements MigrationInterface {
  name = 'SyncWithProduction1770942280000';

  public async up(queryRunner: QueryRunner): Promise<void> {
    // ===================== 1. ALTERAÇÕES EM TABELAS EXISTENTES =====================

    await queryRunner.query(`
      DO $$
      BEGIN
        IF EXISTS (SELECT 1 FROM information_schema.tables WHERE table_schema = 'main_painel' AND table_name = 'tb_info_user') THEN
          ALTER TABLE main_painel.tb_info_user
            ALTER COLUMN bank_name DROP NOT NULL,
            ALTER COLUMN bank_code DROP NOT NULL,
            ALTER COLUMN branch DROP NOT NULL,
            ALTER COLUMN account_number DROP NOT NULL;
        END IF;
      END $$;
    `);

    // ===================== 2. TABELAS AUSENTES =====================

    await queryRunner.query(`
      CREATE TABLE IF NOT EXISTS main_painel.tb_meta_token (
        id serial4 PRIMARY KEY,
        id_user int4 NOT NULL REFERENCES main_painel.tb_user(id) ON DELETE CASCADE,
        long_token text NOT NULL,
        short_token text NOT NULL,
        created_at timestamp NOT NULL DEFAULT now(),
        updated_at timestamp NOT NULL DEFAULT now()
      );
    `);

    await queryRunner.query(`
      CREATE TABLE IF NOT EXISTS main_painel.tb_sites (
        id serial4 PRIMARY KEY,
        domain varchar NOT NULL,
        in_active_view bool NOT NULL DEFAULT false,
        created_at timestamp NOT NULL DEFAULT now(),
        updated_at timestamp NOT NULL DEFAULT now(),
        user_id jsonb DEFAULT '{}'::jsonb,
        user_name text,
        user_email text,
        wordpress_api_key text,
        default_language text,
        category text[],
        site_type text DEFAULT 'wp',
        hosting varchar,
        order_id varchar,
        gam varchar,
        timezone varchar
      );
    `);

    await queryRunner.query(`
      CREATE TABLE IF NOT EXISTS main_painel.tb_ticket_status_type (
        id serial4 PRIMARY KEY,
        name varchar,
        type varchar,
        created_at timestamp DEFAULT now(),
        updated_at timestamp DEFAULT now()
      );
    `);

    await queryRunner.query(`
      DO $$
      BEGIN
        IF (SELECT COUNT(*) FROM main_painel.tb_ticket_status_type) = 0 THEN
          INSERT INTO main_painel.tb_ticket_status_type (name, type) VALUES
            ('open', 'status'),
            ('in_progress', 'status'),
            ('closed', 'status'),
            ('bug', 'type'),
            ('feature', 'type'),
            ('task', 'type');
        END IF;
      END $$;
    `);

    await queryRunner.query(`
      CREATE TABLE IF NOT EXISTS main_painel.tb_ticket (
        id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
        title varchar NOT NULL,
        user_id_created varchar NOT NULL,
        description varchar NOT NULL,
        type_id int4 NOT NULL,
        status_id int4 NOT NULL,
        created_at timestamp DEFAULT now(),
        updated_at timestamp DEFAULT now()
      );
    `);

    await queryRunner.query(`
      CREATE TABLE IF NOT EXISTS main_painel.tb_short_url (
        id serial4 PRIMARY KEY,
        origin varchar NOT NULL,
        short_url varchar NOT NULL,
        created_at timestamp NOT NULL DEFAULT now(),
        updated_at timestamp NOT NULL DEFAULT now()
      );
    `);

    await queryRunner.query(`
      CREATE TABLE IF NOT EXISTS main_painel.tb_report (
        id serial4 PRIMARY KEY,
        name varchar NOT NULL,
        id_report_type int4 REFERENCES main_painel.tb_report_type(id),
        created_at timestamp DEFAULT now(),
        updated_at timestamp DEFAULT now()
      );
    `);

    await queryRunner.query(`
      CREATE TABLE IF NOT EXISTS main_painel.tb_project (
        id serial4 PRIMARY KEY,
        name varchar NOT NULL,
        revenue numeric NOT NULL,
        investment numeric NOT NULL,
        profit numeric NOT NULL,
        comission numeric NOT NULL,
        roi numeric NOT NULL,
        id_post_report int4 NOT NULL,
        utm_post_report varchar NOT NULL,
        id_country int4 REFERENCES main_painel.tb_country(id),
        id_rule_price int4 REFERENCES main_painel.tb_rules_price(id),
        id_profile int4 REFERENCES main_painel.tb_profile(id),
        created_at timestamp DEFAULT now(),
        updated_at timestamp DEFAULT now()
      );
    `);

    await queryRunner.query(`
      CREATE TABLE IF NOT EXISTS main_painel.tb_reports_campagins_metrics (
        id serial4 PRIMARY KEY,
        post_id varchar,
        url text,
        segment varchar,
        countries_totals int4,
        revenue numeric,
        investment numeric,
        cpc numeric,
        ctr numeric,
        ecpm numeric,
        impressions int4,
        profit numeric,
        roi numeric,
        created_at timestamp DEFAULT now(),
        updated_at timestamp DEFAULT now(),
        domain varchar NOT NULL,
        date_report date
      );
    `);

    await queryRunner.query(`
      CREATE TABLE IF NOT EXISTS main_painel.tb_reports_countries_campagins_metrics (
        id serial4 PRIMARY KEY,
        post_report_id int4 NOT NULL,
        country char(2) NOT NULL,
        revenue numeric,
        investment numeric,
        cpc numeric,
        ctr numeric,
        ecpm numeric,
        impressions int4,
        profit numeric,
        roi numeric,
        created_at timestamp DEFAULT now(),
        domain varchar NOT NULL,
        date_report date,
        CONSTRAINT fk_post_report_country
          FOREIGN KEY (post_report_id)
          REFERENCES main_painel.tb_reports_campagins_metrics(id) ON DELETE CASCADE
      );
    `);

    await queryRunner.query(`
      CREATE TABLE IF NOT EXISTS main_painel.tb_campaign_metrics (
        id bigserial PRIMARY KEY,
        project varchar(255),
        manager varchar(255),
        id_post varchar(255),
        id_campaign varchar(255),
        country varchar(100),
        revenue double precision,
        investment double precision,
        cpc double precision,
        cpr double precision,
        ctr double precision,
        ecpm double precision,
        clicks int4,
        result_campaign int4,
        impressions int4,
        viewability double precision,
        efficient_traffic double precision,
        profit double precision,
        roi double precision,
        actions text,
        origin varchar(255),
        created_at timestamp,
        updated_at timestamp
      );
    `);

    await queryRunner.query(`
      CREATE TABLE IF NOT EXISTS main_painel.tb_insight (
        id bigserial PRIMARY KEY,
        ctr numeric,
        cpm numeric,
        viewability numeric[],
        impressions int8,
        cost_per_result numeric[],
        spend numeric,
        cpc numeric,
        clicks int8,
        date_start date,
        date_stop date,
        actions jsonb,
        result_insight numeric[],
        created_at timestamp DEFAULT now(),
        updated_at timestamp DEFAULT now()
      );
    `);

    await queryRunner.query(`
      CREATE TABLE IF NOT EXISTS main_painel.tb_percent_gain (
        id serial4 PRIMARY KEY,
        id_user int4 NOT NULL REFERENCES main_painel.tb_user(id),
        percent numeric NOT NULL,
        created_at timestamp DEFAULT now(),
        updated_at timestamp DEFAULT now()
      );
    `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`DROP TABLE IF EXISTS main_painel.tb_percent_gain`);
    await queryRunner.query(`DROP TABLE IF EXISTS main_painel.tb_insight`);

    await queryRunner.query(`DROP TABLE IF EXISTS main_painel.tb_log_adset`);
    await queryRunner.query(
      `DROP TABLE IF EXISTS main_painel.tb_campaign_metrics`,
    );
    await queryRunner.query(
      `DROP TABLE IF EXISTS main_painel.tb_reports_countries_campagins_metrics`,
    );
    await queryRunner.query(
      `DROP TABLE IF EXISTS main_painel.tb_reports_campagins_metrics`,
    );
    await queryRunner.query(`DROP TABLE IF EXISTS main_painel.tb_project`);
    await queryRunner.query(`DROP TABLE IF EXISTS main_painel.tb_report`);

    await queryRunner.query(`DROP TABLE IF EXISTS main_painel.tb_short_url`);
    await queryRunner.query(`DROP TABLE IF EXISTS main_painel.tb_ticket`);
    await queryRunner.query(
      `DROP TABLE IF EXISTS main_painel.tb_ticket_status_type`,
    );
    await queryRunner.query(`DROP TABLE IF EXISTS main_painel.tb_sites`);
    await queryRunner.query(`DROP TABLE IF EXISTS main_painel.tb_meta_token`);

    await queryRunner.query(`
      DO $$
      BEGIN
        ALTER TABLE main_painel.tb_info_user
          ALTER COLUMN bank_name SET NOT NULL,
          ALTER COLUMN bank_code SET NOT NULL,
          ALTER COLUMN branch SET NOT NULL,
          ALTER COLUMN account_number SET NOT NULL;
      EXCEPTION WHEN others THEN NULL;
      END $$;
    `);
  }
}
