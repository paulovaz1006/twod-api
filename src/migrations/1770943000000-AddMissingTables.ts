import { MigrationInterface, QueryRunner } from 'typeorm';

/**
 * Adiciona tabelas faltantes: tb_metric e tb_permission_profile
 * Necessárias para paridade com produção
 */
export class AddMissingTables1770943000000 implements MigrationInterface {
  name = 'AddMissingTables1770943000000';

  public async up(queryRunner: QueryRunner): Promise<void> {
    // tb_permission_profile - relação profile-permission (entity: permission-profile.entity.ts)
    await queryRunner.query(`
      CREATE TABLE IF NOT EXISTS main_painel.tb_permission_profile (
        id SERIAL PRIMARY KEY,
        profile_id INTEGER REFERENCES main_painel.tb_profile(id),
        permission_id INTEGER REFERENCES main_painel.tb_permission(id)
      );
    `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `DROP TABLE IF EXISTS main_painel.tb_permission_profile`,
    );
    await queryRunner.query(`DROP TABLE IF EXISTS main_painel.tb_metric`);
  }
}
