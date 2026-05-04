import { MigrationInterface, QueryRunner } from 'typeorm';

export class CreateMainPainelTables1700000000000 implements MigrationInterface {
  name = 'CreateMainPainelTables1700000000000';

  public async up(queryRunner: QueryRunner): Promise<void> {
    // SCHEMA
    await queryRunner.query(`
      CREATE SCHEMA IF NOT EXISTS main_painel;
    `);

    await queryRunner.query(`
      CREATE TABLE IF NOT EXISTS main_painel.tb_company (
        id serial4 PRIMARY KEY,
        "name" varchar(255),
        cnpj varchar(20)
      );
    `);

    await queryRunner.query(`
      CREATE TABLE IF NOT EXISTS main_painel.tb_country (
        id serial4 PRIMARY KEY,
        "name" varchar(255) NOT NULL,
        acronym varchar(10)
      );
    `);

    await queryRunner.query(`
      CREATE TABLE IF NOT EXISTS main_painel.tb_feature_flags (
        id serial4 PRIMARY KEY,
        "name" varchar(255) NOT NULL,
        enabled bool DEFAULT false
      );
    `);

    await queryRunner.query(`
      CREATE TABLE IF NOT EXISTS main_painel.tb_nicho (
        id serial4 PRIMARY KEY,
        "name" varchar(255) NOT NULL
      );
    `);

    await queryRunner.query(`
      CREATE TABLE IF NOT EXISTS main_painel.tb_permission (
        id serial4 PRIMARY KEY,
        "module" varchar(255),
        "type" varchar(255)
      );
    `);

    await queryRunner.query(`
      CREATE TABLE IF NOT EXISTS main_painel.tb_profile (
        id serial4 PRIMARY KEY,
        "name" varchar(255),
        permissions jsonb
      );
    `);

    await queryRunner.query(`
      CREATE TABLE IF NOT EXISTS main_painel.tb_report_type (
        id serial4 PRIMARY KEY,
        "name" varchar(255) NOT NULL
      );
    `);

    await queryRunner.query(`
      CREATE TABLE IF NOT EXISTS main_painel.tb_rules_price (
        id serial4 PRIMARY KEY,
        "name" varchar(255) NOT NULL
      );
    `);

    await queryRunner.query(`
      CREATE TABLE IF NOT EXISTS main_painel.tb_social_media (
        id serial4 PRIMARY KEY,
        "name" varchar(255) NOT NULL
      );
    `);

    await queryRunner.query(`
      CREATE TABLE IF NOT EXISTS main_painel.tb_status_adset (
        id serial4 PRIMARY KEY,
        "name" varchar(255) NOT NULL
      );
    `);

    // ===================== USUÁRIOS =====================

    await queryRunner.query(`
      CREATE TABLE IF NOT EXISTS main_painel.tb_user (
        id serial4 PRIMARY KEY,
        "password" varchar(255) NOT NULL,
        email varchar(255) NOT NULL,
        id_company int4,
        id_profile int4 DEFAULT 1,
        created_at timestamp DEFAULT CURRENT_TIMESTAMP,
        updated_at timestamp DEFAULT CURRENT_TIMESTAMP,
        is_active bool DEFAULT false,
        deleted_at date,
        id_manager_user int8
      );
    `);

    await queryRunner.query(`
      DO $$
      BEGIN
        ALTER TABLE main_painel.tb_user
          ADD CONSTRAINT tb_user_id_company_fkey
          FOREIGN KEY (id_company)
          REFERENCES main_painel.tb_company(id);
      EXCEPTION WHEN duplicate_object THEN NULL;
      END $$;
    `);

    await queryRunner.query(`
      DO $$
      BEGIN
        ALTER TABLE main_painel.tb_user
          ADD CONSTRAINT tb_user_id_profile_fkey
          FOREIGN KEY (id_profile)
          REFERENCES main_painel.tb_profile(id);
      EXCEPTION WHEN duplicate_object THEN NULL;
      END $$;
    `);

    // ===================== INFO USER =====================

    await queryRunner.query(`
      CREATE TABLE IF NOT EXISTS main_painel.tb_info_user (
        id serial4 PRIMARY KEY,
        full_name varchar(150) NOT NULL,
        bank_name varchar(100) NOT NULL,
        bank_code varchar(10) NOT NULL,
        branch varchar(20) NOT NULL,
        account_number varchar(20) NOT NULL,
        account_check_digit varchar(5),
        pix_key varchar(150),
        whatsapp_number varchar(20),
        profile_photo text,
        cpf varchar(20),
        city varchar(100),
        state varchar(100),
        social_media_links jsonb,
        user_id int4 NOT NULL,
        address varchar(250),
        complement varchar(250),
        bank_type varchar(15)
      );
    `);

    await queryRunner.query(`
      DO $$
      BEGIN
        ALTER TABLE main_painel.tb_info_user
          ADD CONSTRAINT fk_user_info
          FOREIGN KEY (user_id)
          REFERENCES main_painel.tb_user(id)
          ON DELETE CASCADE;
      EXCEPTION WHEN duplicate_object THEN NULL;
      END $$;
    `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`DROP SCHEMA IF EXISTS main_painel CASCADE;`);
  }
}
