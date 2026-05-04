export class ComplianceItemDto {
  id: number;
  created_at: string;
  severity: string;
  title: string;
  project_domain: string;
  destination_url: string | null;
  reference: string | null;
  description: string | null;
  status: string;
  responsible: { id: number; full_name: string } | null;
  creator: { id: number; full_name: string };
}

export class ComplianceIndicesDto {
  total: number;
  concluidos: number;
  abertos: number;
  urgentes: number;
  resumo_compliance: {
    criticos: number;
    medianos: number;
    simples: number;
  };
}

export class ComplianceListResponseDto {
  items: ComplianceItemDto[];
  indices: ComplianceIndicesDto;
}
