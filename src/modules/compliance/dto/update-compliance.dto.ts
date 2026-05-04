import { ApiProperty } from '@nestjs/swagger';
import {
  IsString,
  IsOptional,
  IsIn,
  IsNumber,
  IsInt,
  MinLength,
} from 'class-validator';

const SEVERITY_VALUES = ['critico', 'urgente', 'mediano', 'simples'] as const;
const STATUS_VALUES = ['em_aberto', 'em_analise', 'concluido'] as const;

export class UpdateComplianceDto {
  @ApiProperty({ example: 'Problema de acessibilidade no formulário', required: false })
  @IsOptional()
  @IsString()
  @MinLength(1)
  title?: string;

  @ApiProperty({
    example: 'urgente',
    enum: SEVERITY_VALUES,
    required: false,
  })
  @IsOptional()
  @IsString()
  @IsIn(SEVERITY_VALUES)
  severity?: (typeof SEVERITY_VALUES)[number];

  @ApiProperty({ example: 'exemplo.com', required: false })
  @IsOptional()
  @IsString()
  @MinLength(1)
  project_domain?: string;

  @ApiProperty({
    example: 'https://exemplo.com/pagina-com-problema',
    required: false,
  })
  @IsOptional()
  @IsString()
  destination_url?: string;

  @ApiProperty({ example: 'REF-001', required: false })
  @IsOptional()
  @IsString()
  reference?: string;

  @ApiProperty({ example: 'Descrição detalhada do problema', required: false })
  @IsOptional()
  @IsString()
  description?: string;

  @ApiProperty({
    example: 'em_analise',
    enum: STATUS_VALUES,
    required: false,
  })
  @IsOptional()
  @IsString()
  @IsIn(STATUS_VALUES)
  status?: (typeof STATUS_VALUES)[number];

  @ApiProperty({ example: 2, required: false })
  @IsOptional()
  @IsNumber()
  @IsInt()
  responsible_id?: number;
}
