import { Injectable } from '@nestjs/common';
import { DataSource, Repository, IsNull } from 'typeorm';
import { Team } from 'src/entities/team.entity';

const ENRICHED_TEAMS_BASE_QUERY = `
  SELECT 
    t.id,
    t.name,
    t.description,
    t.tags,
    t.id_manager_user,
    t.created_at AS "createdAt",
    t.updated_at AS "updatedAt",
    t.deleted_at AS "deletedAt",
    t.is_active AS "isActive",
    (
      SELECT json_build_object(
        'id', m.id,
        'fullName', COALESCE(miu.full_name, m.email),
        'email', m.email,
        'role', COALESCE(mp.name, 'N/A'),
        'profilePhoto', miu.profile_photo,
        'address', COALESCE(TRIM(BOTH ', ' FROM NULLIF(CONCAT_WS(', ', miu.address, miu.complement, miu.city, miu.state), '')), ''),
        'phone', miu.whatsapp_number
      )
      FROM main_painel.tb_user m
      LEFT JOIN main_painel.tb_info_user miu ON miu.user_id = m.id
      LEFT JOIN main_painel.tb_profile mp ON mp.id = m.id_profile
      WHERE m.id = t.id_manager_user
      LIMIT 1
    ) AS manager,
    (
      SELECT COALESCE(
        json_agg(
          json_build_object(
            'id', mem.id,
            'email', mem.email,
            'abbreviation', CASE 
              WHEN miu2.full_name IS NOT NULL AND TRIM(miu2.full_name) != ''
              THEN UPPER(
                LEFT(SPLIT_PART(TRIM(miu2.full_name), ' ', 1), 1) ||
                COALESCE(LEFT(NULLIF(SPLIT_PART(TRIM(miu2.full_name), ' ', 2), ''), 1), LEFT(SPLIT_PART(TRIM(miu2.full_name), ' ', 1), 1))
              )
              ELSE UPPER(LEFT(mem.email, 2))
            END,
            'profilePhoto', miu2.profile_photo,
            'tooltip', json_build_object(
              'name', COALESCE(miu2.full_name, mem.email),
              'role', COALESCE(mp2.name, 'N/A')
            )
          ) ORDER BY mem.id
        ),
        '[]'::json
      )
      FROM main_painel.tb_team_member tm
      JOIN main_painel.tb_user mem ON mem.id = tm.user_id AND mem.deleted_at IS NULL
      LEFT JOIN main_painel.tb_info_user miu2 ON miu2.user_id = mem.id
      LEFT JOIN main_painel.tb_profile mp2 ON mp2.id = mem.id_profile
      WHERE tm.team_id = t.id
    ) AS members,
    (
      SELECT COALESCE(
        json_agg(
          json_build_object(
            'id', s.id,
            'domain', s.domain,
            'name', s.name,
            'cover_photo', s.cover_photo
          ) ORDER BY s.id
        ),
        '[]'::json
      )
      FROM main_painel.tb_team_site ts
      JOIN main_painel.tb_sites s ON s.id = ts.id_site
      WHERE ts.id_team = t.id
    ) AS sites
  FROM main_painel.tb_team t
  WHERE t.deleted_at IS NULL
`;

@Injectable()
export class TeamsRepository extends Repository<Team> {
  constructor(private readonly dataSource: DataSource) {
    super(Team, dataSource.createEntityManager());
  }

  async findAllEnrichedForAdmin(): Promise<any[]> {
    const query = `${ENRICHED_TEAMS_BASE_QUERY} ORDER BY t.created_at DESC`;
    return this.dataSource.query(query);
  }

  async findAllEnrichedForManagerOrMember(userId: number): Promise<any[]> {
    const query = `
      ${ENRICHED_TEAMS_BASE_QUERY}
      AND (
        t.id_manager_user = $1
        OR t.id IN (
          SELECT tm.team_id FROM main_painel.tb_team_member tm WHERE tm.user_id = $1
        )
      )
      ORDER BY t.created_at DESC
    `;
    return this.dataSource.query(query, [userId]);
  }

  async findAllForAdmin(): Promise<Team[]> {
    return this.find({
      where: { deletedAt: IsNull() },
      relations: ['manager', 'members'],
      order: { createdAt: 'DESC' },
    });
  }

  async findAllForManagerOrMember(userId: number): Promise<Team[]> {
    return this.createQueryBuilder('team')
      .leftJoinAndSelect('team.manager', 'manager')
      .leftJoinAndSelect('team.members', 'members')
      .where('team.deleted_at IS NULL')
      .andWhere(
        '(team.id_manager_user = :userId OR team.id IN (SELECT tm.team_id FROM main_painel.tb_team_member tm WHERE tm.user_id = :userId))',
        { userId },
      )
      .orderBy('team.created_at', 'DESC')
      .getMany();
  }

  async findByIdWithRelations(id: number): Promise<Team | null> {
    return this.findOne({
      where: { id, deletedAt: IsNull() },
      relations: [
        'manager',
        'manager.infoUsers',
        'members',
        'members.infoUsers',
        'sites',
      ],
    });
  }
}
