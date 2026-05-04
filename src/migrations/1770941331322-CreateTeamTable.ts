import { MigrationInterface, QueryRunner } from 'typeorm';

export class CreateTeamTable1770941331322 implements MigrationInterface {
  name = 'CreateTeamTable1770941331322';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      CREATE TABLE IF NOT EXISTS main_painel.tb_team (
        id serial4 NOT NULL,
        "name" varchar(150) NOT NULL,
        description text,
        tags text[],
        id_manager_user int4 NOT NULL,
        created_at timestamp NOT NULL DEFAULT now(),
        updated_at timestamp NOT NULL DEFAULT now(),
        deleted_at timestamp,
        is_active bool NOT NULL DEFAULT true,
        CONSTRAINT tb_team_pkey PRIMARY KEY (id),
        CONSTRAINT fk_team_manager FOREIGN KEY (id_manager_user)
          REFERENCES main_painel.tb_user(id) ON DELETE RESTRICT
      );
    `);

    await queryRunner.query(`
      CREATE INDEX IF NOT EXISTS idx_tb_team_id_manager_user
        ON main_painel.tb_team(id_manager_user);
    `);

    await queryRunner.query(`
      CREATE TABLE IF NOT EXISTS main_painel.tb_team_member (
        team_id int4 NOT NULL,
        user_id int4 NOT NULL,
        CONSTRAINT tb_team_member_pkey PRIMARY KEY (team_id, user_id),
        CONSTRAINT fk_team_member_team FOREIGN KEY (team_id)
          REFERENCES main_painel.tb_team(id) ON DELETE CASCADE,
        CONSTRAINT fk_team_member_user FOREIGN KEY (user_id)
          REFERENCES main_painel.tb_user(id) ON DELETE CASCADE
      );
    `);

    await queryRunner.query(`
      CREATE INDEX IF NOT EXISTS idx_tb_team_member_team_id
        ON main_painel.tb_team_member(team_id);
    `);

    await queryRunner.query(`
      CREATE INDEX IF NOT EXISTS idx_tb_team_member_user_id
        ON main_painel.tb_team_member(user_id);
    `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`DROP TABLE IF EXISTS main_painel.tb_team_member`);
    await queryRunner.query(`DROP TABLE IF EXISTS main_painel.tb_team`);
  }
}
