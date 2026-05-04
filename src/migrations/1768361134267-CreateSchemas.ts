import { MigrationInterface, QueryRunner } from 'typeorm';

export class CreateSchemas1700000001000 implements MigrationInterface {
  name = 'CreateSchemas1700000001000';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      CREATE SCHEMA IF NOT EXISTS main_painel;
    `);

    await queryRunner.query(`
      CREATE SCHEMA IF NOT EXISTS investor;
    `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      DROP SCHEMA IF EXISTS investor CASCADE;
    `);

    await queryRunner.query(`
      DROP SCHEMA IF EXISTS main_painel CASCADE;
    `);
  }
}
