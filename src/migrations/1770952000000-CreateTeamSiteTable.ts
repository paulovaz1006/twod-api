import { MigrationInterface, QueryRunner } from 'typeorm';

export class CreateTeamSiteTable1770952000000 implements MigrationInterface {
  name = 'CreateTeamSiteTable1770952000000';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      CREATE TABLE IF NOT EXISTS main_painel.tb_team_site (
        id_team int4 NOT NULL,
        id_site int4 NOT NULL,
        created_at timestamp NOT NULL DEFAULT now(),
        CONSTRAINT tb_team_site_pkey PRIMARY KEY (id_team, id_site),
        CONSTRAINT fk_team_site_team FOREIGN KEY (id_team)
          REFERENCES main_painel.tb_team(id) ON DELETE CASCADE,
        CONSTRAINT fk_team_site_site FOREIGN KEY (id_site)
          REFERENCES main_painel.tb_sites(id) ON DELETE CASCADE
      );
    `);

    await queryRunner.query(`
      CREATE INDEX IF NOT EXISTS idx_tb_team_site_team_id
        ON main_painel.tb_team_site(id_team);
    `);

    await queryRunner.query(`
      CREATE INDEX IF NOT EXISTS idx_tb_team_site_site_id
        ON main_painel.tb_team_site(id_site);
    `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`DROP TABLE IF EXISTS main_painel.tb_team_site`);
  }
}
