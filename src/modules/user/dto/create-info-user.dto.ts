import {
  IsNotEmpty,
  IsOptional,
  IsString,
  IsNumber,
  Length,
  IsArray,
} from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class CreateInfoUserDto {
  @IsNotEmpty()
  @IsString()
  @Length(1, 150)
  @ApiProperty({ example: 'João Silva', description: 'Nome completo' })
  fullName: string;

  @IsNotEmpty()
  @IsArray()
  @ApiProperty({ example: [1], description: 'IDs dos sites' })
  site: string[] | { id: number }[];

  @IsNotEmpty()
  @IsNumber()
  @ApiProperty({ example: 10, description: 'Percentual' })
  percent: number;

  @IsOptional()
  @IsString()
  @Length(1, 100)
  bankName?: string;

  @IsOptional()
  @IsString()
  @Length(1, 10)
  bankCode?: string;

  @IsOptional()
  @IsString()
  @Length(1, 15)
  bankType?: string;

  @IsOptional()
  @IsString()
  @Length(1, 20)
  branch?: string;

  @IsOptional()
  @IsString()
  @Length(1, 20)
  accountNumber?: string;

  @IsOptional()
  @IsString()
  @Length(1, 5)
  accountCheckDigit?: string;

  @IsOptional()
  @IsString()
  @Length(1, 150)
  pixKey?: string;

  @IsOptional()
  @IsString()
  @Length(1, 20)
  whatsappNumber?: string;

  @IsOptional()
  @IsString()
  profilePhoto?: string;

  @IsOptional()
  @IsString()
  @Length(1, 20)
  cpf?: string;

  @IsOptional()
  @IsString()
  @Length(1, 100)
  city?: string;

  @IsOptional()
  @IsString()
  @Length(1, 100)
  state?: string;

  @IsOptional()
  @IsString()
  @Length(1, 250)
  address?: string;

  @IsOptional()
  @IsString()
  @Length(1, 250)
  complement?: string;

  @IsOptional()
  socialMediaLinks?: { social_media: string; link: string }[];
}
