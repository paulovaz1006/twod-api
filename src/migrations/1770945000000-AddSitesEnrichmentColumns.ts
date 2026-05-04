import { MigrationInterface, QueryRunner } from 'typeorm';

/**
 * Adiciona colunas para enriquecimento da listagem de sites:
 * - name: nome do site
 * - cover_photo: URL da foto/capa
 * - manager_id: FK para gestor responsável
 */
export class AddSitesEnrichmentColumns1770945000000
  implements MigrationInterface
{
  name = 'AddSitesEnrichmentColumns1770945000000';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      ALTER TABLE main_painel.tb_sites
      ADD COLUMN IF NOT EXISTS name text;
    `);
    await queryRunner.query(`
      ALTER TABLE main_painel.tb_sites
      ADD COLUMN IF NOT EXISTS cover_photo text;
    `);
    await queryRunner.query(`
      ALTER TABLE main_painel.tb_sites
      ADD COLUMN IF NOT EXISTS manager_id int4 REFERENCES main_painel.tb_user(id) ON DELETE SET NULL;
    `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      ALTER TABLE main_painel.tb_sites DROP COLUMN IF EXISTS manager_id;
    `);
    await queryRunner.query(`
      ALTER TABLE main_painel.tb_sites DROP COLUMN IF EXISTS cover_photo;
    `);
    await queryRunner.query(`
      ALTER TABLE main_painel.tb_sites DROP COLUMN IF EXISTS name;
    `);
  }
}
