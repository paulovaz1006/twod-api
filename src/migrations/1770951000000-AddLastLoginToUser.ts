import { MigrationInterface, QueryRunner } from 'typeorm';

export class AddLastLoginToUser1770951000000 implements MigrationInterface {
  name = 'AddLastLoginToUser1770951000000';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      ALTER TABLE main_painel.tb_user
      ADD COLUMN IF NOT EXISTS last_login_at timestamp NULL;
    `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      ALTER TABLE main_painel.tb_user
      DROP COLUMN IF EXISTS last_login_at;
    `);
  }
}
