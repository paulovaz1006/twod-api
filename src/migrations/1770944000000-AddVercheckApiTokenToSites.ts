import { MigrationInterface, QueryRunner } from 'typeorm';

/**
 * Adiciona coluna vercheck_api_token em tb_sites para integração com plugin VerCheck API.
 * Permite verificar versão de plugins premium que não estão no WordPress.org.
 */
export class AddVercheckApiTokenToSites1770944000000
  implements MigrationInterface
{
  name = 'AddVercheckApiTokenToSites1770944000000';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      ALTER TABLE main_painel.tb_sites
      ADD COLUMN IF NOT EXISTS vercheck_api_token text;
    `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      ALTER TABLE main_painel.tb_sites
      DROP COLUMN IF EXISTS vercheck_api_token;
    `);
  }
}
