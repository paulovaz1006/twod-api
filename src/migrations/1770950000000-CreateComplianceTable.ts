import { MigrationInterface, QueryRunner } from 'typeorm';

/**
 * Cria a tabela tb_compliance para casos de compliance.
 */
export class CreateComplianceTable1770950000000 implements MigrationInterface {
  name = 'CreateComplianceTable1770950000000';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      CREATE TABLE IF NOT EXISTS main_painel.tb_compliance (
        id serial4 PRIMARY KEY,
        created_at timestamp DEFAULT CURRENT_TIMESTAMP,
        updated_at timestamp DEFAULT CURRENT_TIMESTAMP,
        severity varchar(50) NOT NULL,
        title varchar(255) NOT NULL,
        project_domain varchar(255) NOT NULL,
        destination_url text,
        reference varchar(100),
        description text,
        status varchar(50) DEFAULT 'em_aberto',
        responsible_id int4,
        creator_id int4 NOT NULL,
        CONSTRAINT fk_compliance_responsible
          FOREIGN KEY (responsible_id)
          REFERENCES main_painel.tb_user(id)
          ON DELETE SET NULL,
        CONSTRAINT fk_compliance_creator
          FOREIGN KEY (creator_id)
          REFERENCES main_painel.tb_user(id)
          ON DELETE CASCADE
      );
    `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`DROP TABLE IF EXISTS main_painel.tb_compliance;`);
  }
}
