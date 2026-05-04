import { Injectable } from '@nestjs/common';
import { DataSource, Repository } from 'typeorm';
import { Ticket } from 'src/entities/ticket.entity';

@Injectable()
export class TicketRepository extends Repository<Ticket> {
  constructor(private readonly dataSource: DataSource) {
    super(Ticket, dataSource.createEntityManager());
  }

  async findTicketTypes() {
    const query = `
      select *
      from main_painel.tb_ticket_status_type
      where type = 'type'
      order by id asc;
    `;
    return this.dataSource.query(query);
  }

  async resolveStatusId(nameOrId: string | number): Promise<number> {
    const id = Number(nameOrId);
    if (!Number.isNaN(id) && id > 0) return id;
    const [row] = await this.dataSource.query(
      `SELECT id FROM main_painel.tb_ticket_status_type WHERE type = 'status' AND name = $1 LIMIT 1`,
      [String(nameOrId)],
    );
    return row?.id ?? 1;
  }

  async resolveTypeId(nameOrId: string | number): Promise<number> {
    const id = Number(nameOrId);
    if (!Number.isNaN(id) && id > 0) return id;
    const [row] = await this.dataSource.query(
      `SELECT id FROM main_painel.tb_ticket_status_type WHERE type = 'type' AND name = $1 LIMIT 1`,
      [String(nameOrId)],
    );
    return row?.id ?? 1;
  }

  async findAllWithCreatorName(userId?: string) {
    const params: string[] = [];
    const where = userId ? 'where t.user_id_created = $1' : '';
    if (userId) params.push(userId);

    const query = `
      select
        t.*,
        tiu.full_name as user_name,
        ttype.name as type_name
      from main_painel.tb_ticket t
      left join main_painel.tb_info_user tiu
        on tiu.user_id::text = t.user_id_created
      left join main_painel.tb_ticket_status_type ttype
        on ttype.type = 'type'
        and ttype.id = t.type_id 
      ${where}
      order by t.created_at desc;
    `;

    return this.dataSource.query(query, params);
  }
}
