import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import {
  IsString,
  IsNumber,
  IsOptional,
  IsArray,
  MinLength,
  MaxLength,
} from 'class-validator';

export class CreateTeamDto {
  @IsString()
  @MinLength(1)
  @MaxLength(150)
  @ApiProperty({ example: 'Equipe de Marketing', description: 'Nome da equipe' })
  name: string;

  @IsString()
  @IsOptional()
  @ApiPropertyOptional({ example: 'Equipe responsável por campanhas', description: 'Descrição da equipe' })
  description?: string;

  @IsArray()
  @IsOptional()
  @IsString({ each: true })
  @ApiPropertyOptional({ example: ['marketing', 'social'], description: 'Tags da equipe' })
  tags?: string[];

  @IsNumber()
  @ApiProperty({ example: 1, description: 'ID do usuário gerente responsável' })
  idManagerUser: number;

  @IsArray()
  @IsOptional()
  @IsNumber({}, { each: true })
  @ApiPropertyOptional({ example: [2, 3, 4], description: 'IDs dos usuários membros da equipe' })
  memberIds?: number[];

  @IsArray()
  @IsOptional()
  @IsNumber({}, { each: true })
  @ApiPropertyOptional({ example: [1, 2], description: 'IDs dos sites vinculados à equipe' })
  siteIds?: number[];
}
