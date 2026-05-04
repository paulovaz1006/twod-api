import { Injectable, NotFoundException } from '@nestjs/common';
import { ComplianceRepository } from './compliance.repository';
import { CreateComplianceDto } from './dto/create-compliance.dto';
import { UpdateComplianceDto } from './dto/update-compliance.dto';
import type { ComplianceListResponseDto } from './dto/compliance-response.dto';

@Injectable()
export class ComplianceService {
  constructor(private readonly complianceRepository: ComplianceRepository) {}

  async findAll(): Promise<ComplianceListResponseDto> {
    const [items, indices] = await Promise.all([
      this.complianceRepository.findAllWithCreatorAndResponsible(),
      this.complianceRepository.getIndices(),
    ]);

    return {
      items: items.map((row) => ({
        id: row.id,
        created_at:
          row.created_at instanceof Date
            ? row.created_at.toISOString()
            : String(row.created_at),
        severity: row.severity,
        title: row.title,
        project_domain: row.project_domain,
        destination_url: row.destination_url,
        reference: row.reference,
        description: row.description,
        status: row.status,
        responsible: row.responsible_id
          ? {
              id: row.responsible_id,
              full_name: row.responsible_full_name ?? 'N/A',
            }
          : null,
        creator: {
          id: row.creator_id,
          full_name: row.creator_full_name ?? 'N/A',
        },
      })),
      indices: {
        total: indices.total,
        concluidos: indices.concluidos,
        abertos: indices.abertos,
        urgentes: indices.urgentes,
        resumo_compliance: {
          criticos: indices.criticos,
          medianos: indices.medianos,
          simples: indices.simples,
        },
      },
    };
  }

  async findOne(id: number) {
    const row =
      await this.complianceRepository.findOneWithCreatorAndResponsible(id);
    if (!row) {
      throw new NotFoundException('Compliance não encontrado');
    }
    return {
      id: row.id,
      created_at:
        row.created_at instanceof Date
          ? row.created_at.toISOString()
          : String(row.created_at),
      updated_at:
        row.updated_at instanceof Date
          ? row.updated_at.toISOString()
          : String(row.updated_at),
      severity: row.severity,
      title: row.title,
      project_domain: row.project_domain,
      destination_url: row.destination_url,
      reference: row.reference,
      description: row.description,
      status: row.status,
      responsible: row.responsible_id
        ? {
            id: row.responsible_id,
            full_name: row.responsible_full_name ?? 'N/A',
          }
        : null,
      creator: {
        id: row.creator_id,
        full_name: row.creator_full_name ?? 'N/A',
      },
    };
  }

  async create(payload: CreateComplianceDto, creatorId: number) {
    const entity = this.complianceRepository.create({
      ...payload,
      creator_id: creatorId,
      status: payload.status ?? 'em_aberto',
    });
    const saved = await this.complianceRepository.save(entity);
    return this.findOne(saved.id);
  }

  async update(id: number, payload: UpdateComplianceDto) {
    const existing = await this.complianceRepository.findOne({ where: { id } });
    if (!existing) {
      throw new NotFoundException('Compliance não encontrado');
    }
    Object.assign(existing, payload);
    await this.complianceRepository.save(existing);
    return this.findOne(id);
  }

  async remove(id: number) {
    const existing = await this.complianceRepository.findOne({ where: { id } });
    if (!existing) {
      throw new NotFoundException('Compliance não encontrado');
    }
    await this.complianceRepository.delete(id);
    return { deleted: true };
  }
}
