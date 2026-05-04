import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsOptional, IsString, Length } from 'class-validator';

export class UpdateInfoUserDto {
  @ApiPropertyOptional({ example: 'João Silva', description: 'Nome completo' })
  @IsOptional()
  @IsString()
  @Length(1, 150)
  fullName?: string;

  @ApiPropertyOptional({ example: 'https://...', description: 'URL da foto de perfil' })
  @IsOptional()
  @IsString()
  profilePhoto?: string;

  @ApiPropertyOptional({ example: '11999999999', description: 'WhatsApp' })
  @IsOptional()
  @IsString()
  @Length(1, 20)
  whatsappNumber?: string;

  @ApiPropertyOptional({ example: 'Rua X, 123', description: 'Endereço' })
  @IsOptional()
  @IsString()
  @Length(1, 250)
  address?: string;

  @ApiPropertyOptional({ example: 'Apto 101', description: 'Complemento' })
  @IsOptional()
  @IsString()
  @Length(1, 250)
  complement?: string;

  @ApiPropertyOptional({ example: 'São Paulo', description: 'Cidade' })
  @IsOptional()
  @IsString()
  @Length(1, 100)
  city?: string;

  @ApiPropertyOptional({ example: 'SP', description: 'Estado' })
  @IsOptional()
  @IsString()
  @Length(1, 100)
  state?: string;

  @ApiPropertyOptional({ example: '12345678900', description: 'CPF' })
  @IsOptional()
  @IsString()
  @Length(1, 20)
  cpf?: string;

  @ApiPropertyOptional({ example: 'Banco X', description: 'Nome do banco' })
  @IsOptional()
  @IsString()
  @Length(1, 100)
  bankName?: string;

  @ApiPropertyOptional({ example: '001', description: 'Código do banco' })
  @IsOptional()
  @IsString()
  @Length(1, 10)
  bankCode?: string;

  @ApiPropertyOptional({ example: 'corrente', description: 'Tipo de conta' })
  @IsOptional()
  @IsString()
  @Length(1, 15)
  bankType?: string;

  @ApiPropertyOptional({ example: '0001', description: 'Agência' })
  @IsOptional()
  @IsString()
  @Length(1, 20)
  branch?: string;

  @ApiPropertyOptional({ example: '12345', description: 'Número da conta' })
  @IsOptional()
  @IsString()
  @Length(1, 20)
  accountNumber?: string;

  @ApiPropertyOptional({ example: '1', description: 'Dígito verificador' })
  @IsOptional()
  @IsString()
  @Length(1, 5)
  accountCheckDigit?: string;

  @ApiPropertyOptional({ example: 'email@example.com', description: 'Chave PIX' })
  @IsOptional()
  @IsString()
  @Length(1, 150)
  pixKey?: string;

  @IsOptional()
  socialMediaLinks?: { social_media: string; link: string }[];
}
