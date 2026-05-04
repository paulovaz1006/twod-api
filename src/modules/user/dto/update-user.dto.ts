import { ApiPropertyOptional } from '@nestjs/swagger';
import {
  IsString,
  IsOptional,
  IsEmail,
  IsNumber,
  IsBoolean,
  MinLength,
} from 'class-validator';

export class UpdateUserDto {
  @ApiPropertyOptional({ example: 'newpassword123', description: 'Nova senha' })
  @IsOptional()
  @IsString()
  @MinLength(6)
  password?: string;

  @ApiPropertyOptional({ example: 'user@example.com', description: 'E-mail' })
  @IsOptional()
  @IsEmail()
  email?: string;

  @ApiPropertyOptional({ example: 1, description: 'ID do perfil' })
  @IsOptional()
  @IsNumber()
  id_profile?: number;

  @ApiPropertyOptional({ example: true, description: 'Usuário ativo' })
  @IsOptional()
  @IsBoolean()
  isActive?: boolean;
}
