import { Injectable } from '@nestjs/common';
import { DataSource, Repository } from 'typeorm';
import { Compliance } from 'src/entities/compliance.entity';

export interface ComplianceWithNames {
  id: number;
  created_at: Date;
  updated_at: Date;
  severity: string;
  title: string;
  project_domain: string;
  destination_url: string | null;
  reference: string | null;
  description: string | null;
  status: string;
  responsible_id: number | null;
  creator_id: number;
  creator_full_name: string | null;
  responsible_full_name: string | null;
}

export interface ComplianceIndices {
  total: number;
  concluidos: number;
  abertos: number;
  urgentes: number;
  criticos: number;
  medianos: number;
  simples: number;
}

@Injectable()
export class ComplianceRepository extends Repository<Compliance> {
  constructor(private readonly dataSource: DataSource) {
    super(Compliance, dataSource.createEntityManager());
  }

  async findAllWithCreatorAndResponsible(): Promise<ComplianceWithNames[]> {
    const query = `
      SELECT
        c.id,
        c.created_at,
        c.updated_at,
        c.severity,
        c.title,
        c.project_domain,
        c.destination_url,
        c.reference,
        c.description,
        c.status,
        c.responsible_id,
        c.creator_id,
        creator_info.full_name AS creator_full_name,
        responsible_info.full_name AS responsible_full_name
      FROM main_painel.tb_compliance c
      LEFT JOIN main_painel.tb_info_user creator_info
        ON creator_info.user_id = c.creator_id
      LEFT JOIN main_painel.tb_info_user responsible_info
        ON responsible_info.user_id = c.responsible_id
      ORDER BY c.created_at DESC
    `;
    return this.dataSource.query(query);
  }

  async findOneWithCreatorAndResponsible(
    id: number,
  ): Promise<ComplianceWithNames | null> {
    const query = `
      SELECT
        c.id,
        c.created_at,
        c.updated_at,
        c.severity,
        c.title,
        c.project_domain,
        c.destination_url,
        c.reference,
        c.description,
        c.status,
        c.responsible_id,
        c.creator_id,
        creator_info.full_name AS creator_full_name,
        responsible_info.full_name AS responsible_full_name
      FROM main_painel.tb_compliance c
      LEFT JOIN main_painel.tb_info_user creator_info
        ON creator_info.user_id = c.creator_id
      LEFT JOIN main_painel.tb_info_user responsible_info
        ON responsible_info.user_id = c.responsible_id
      WHERE c.id = $1
    `;
    const rows = await this.dataSource.query(query, [id]);
    return rows[0] ?? null;
  }

  async getIndices(): Promise<ComplianceIndices> {
    const query = `
      SELECT
        COUNT(*)::int AS total,
        COUNT(*) FILTER (WHERE status = 'concluido')::int AS concluidos,
        COUNT(*) FILTER (WHERE status IN ('em_aberto', 'em_analise'))::int AS abertos,
        COUNT(*) FILTER (WHERE severity = 'urgente')::int AS urgentes,
        COUNT(*) FILTER (WHERE severity = 'critico')::int AS criticos,
        COUNT(*) FILTER (WHERE severity = 'mediano')::int AS medianos,
        COUNT(*) FILTER (WHERE severity = 'simples')::int AS simples
      FROM main_painel.tb_compliance
    `;
    const [row] = await this.dataSource.query(query);
    return {
      total: row?.total ?? 0,
      concluidos: row?.concluidos ?? 0,
      abertos: row?.abertos ?? 0,
      urgentes: row?.urgentes ?? 0,
      criticos: row?.criticos ?? 0,
      medianos: row?.medianos ?? 0,
      simples: row?.simples ?? 0,
    };
  }
}
