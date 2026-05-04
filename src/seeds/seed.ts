import { AppDataSource } from '../data-source';
import * as bcrypt from 'bcrypt';

const PROFILES = [
  {
    id: 1,
    name: 'admin',
    permissions:
      '{"modules":{"meta":["create","read","update","write"],"manager":["create","read","update","write"],"reports":["create","read","update","write"],"tickets":["create","read","update","write"],"investor":["create","read","update","write"],"campaigns":["create","read","update","write"],"dashboard":["create","read","update","write"],"compliance":["create","read","update","write"],"network_teams":["create","read","update","write"],"network_users":["create","read","update","write"],"tools_monitor":["create","read","update","write"],"tools_shorter":["create","read","update","write"],"projects_sites":["create","read","update","write"],"tools_creative":["create","read","update","write"],"profile_profile":["create","read","update","write"],"finances_finance":["create","read","update","write"],"investor_network":["create","read","update","write"],"projects_plugins":["create","read","update","write"],"tools_elevenlabs":["create","read","update","write"],"investor_withdraw":["create","read","update","write"],"network_register_user":["create","read","update","write"],"finances_operation_resume":["create","read","update","write"],"finances_investment_resume":["create","read","update","write"],"tools_creative_generate_text":["create","read","update","write"]}}',
  },
  {
    id: 2,
    name: 'manager',
    permissions:
      '{"modules":{"meta":["create","read","update","write"],"reports":["create","read","update","write"],"tickets":["create","read","update","write"],"campaigns":["create","read","update","write"],"dashboard":["create","read","update","write"],"compliance":["create","read","update","write"],"network_teams":["create","read","update","write"],"network_users":["create","read","update","write"],"tools_monitor":["create","read","update","write"],"tools_shorter":["create","read","update","write"],"projects_sites":["create","read","update","write"],"tools_creative":["create","read","update","write"],"profile_profile":["create","read","update","write"],"finances_finance":["create","read","update","write"],"projects_plugins":["create","read","update","write"],"tools_elevenlabs":["create","read","update","write"],"network_register_user":["create","read","update","write"],"finances_operation_resume":["create","read","update","write"],"finances_investment_resume":["create","read","update","write"],"tools_creative_generate_text":["create","read","update","write"]}}',
  },
  {
    id: 3,
    name: 'user',
    permissions:
      '{"modules":{"meta":["create","read","update","delete"],"reports":["create","read","update","delete"],"tickets":["create","read","update","delete"],"campaigns":["read","update","delete"],"dashboard":["create","read","update","delete"],"compliance":["create","read","update","delete"],"network_teams":["read"],"tools_monitor":["create","read","update","delete"],"tools_shorter":["create","read","update","delete"],"projects_sites":["create","read","update","delete"],"tools_creative":["create","read","update","delete"],"profile_profile":["create","read","update","delete"],"projects_plugins":["create","read","update","delete"],"tools_elevenlabs":["create","read","update","delete"],"tools_creative_generate_text":["create","read","update","delete"]}}',
  },
  {
    id: 4,
    name: 'investor',
    permissions:
      '{"modules":{"finances":["create","read","update","write"],"dashboard":["create","read","update","write"],"finances_extract":["create","read","update","write"],"finances_withdraw":["create","read","update","write"],"dashboard_investor":["create","read","update","write"]}}',
  },
];

async function run() {
  await AppDataSource.initialize();

  const queryRunner = AppDataSource.createQueryRunner();
  await queryRunner.connect();

  try {
    // 1. Seed tb_profile (admin, manager, user, investor)
    for (const profile of PROFILES) {
      await queryRunner.query(
        `
        INSERT INTO main_painel.tb_profile (id, name, permissions)
        VALUES ($1, $2, $3::jsonb)
        ON CONFLICT (id) DO UPDATE SET
          name = EXCLUDED.name,
          permissions = EXCLUDED.permissions
      `,
        [profile.id, profile.name, profile.permissions],
      );
    }

    // Ajustar sequence
    await queryRunner.query(`
      SELECT setval(
        pg_get_serial_sequence('main_painel.tb_profile', 'id'),
        GREATEST(4, (SELECT COALESCE(MAX(id), 0) FROM main_painel.tb_profile))
      )
    `);

    // 2. Seed tb_user (admin)
    const hashedPassword = await bcrypt.hash('admin123', 10);

    await queryRunner.query(
      `DELETE FROM main_painel.tb_user WHERE email = $1`,
      ['luandr92@gmail.com'],
    );

    await queryRunner.query(
      `
      INSERT INTO main_painel.tb_user (
        email, password, id_profile, id_manager_user, is_active
      )
      VALUES ($1, $2, 1, 1, true)
    `,
      ['luandr92@gmail.com', hashedPassword],
    );
  } catch (err) {
    console.error('Erro ao executar seeds:', err);
    throw err;
  } finally {
    await queryRunner.release();
    await AppDataSource.destroy();
  }
}

run();
