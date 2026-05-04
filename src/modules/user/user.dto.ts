import { Transform } from 'class-transformer';
import { IsString, IsEmail, IsOptional, IsNumber, IsBoolean } from 'class-validator';
import { cleanCharacterSpecial } from 'src/common/shared/utils';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class UserDTO {
  @IsString()
  @ApiProperty({ example: '123456', description: 'Senha do usuário' })
  password: string;

  @IsEmail()
  @ApiProperty({ example: 'john@example.com', description: 'E-mail do usuário' })
  email: string;

  @IsNumber()
  @IsOptional()
  @ApiProperty({ example: 1, description: 'ID do perfil associado ao usuário' })
  id_profile: number;

  @IsNumber()
  @IsOptional()
  idManagerUser: number;

  @IsOptional()
  @IsString()
  @ApiPropertyOptional({ example: 'user', description: 'Nome do perfil (default: user)' })
  profileName?: string = 'user';

  @IsBoolean()
  @IsOptional()
  isActive: boolean = false;

  @ApiProperty({ example: new Date(), description: 'Data de criação do usuário' })
  created_at: Date = new Date();

  @ApiProperty({ example: new Date(), description: 'Data da última atualização do usuário' })
  updated_at: Date = new Date();

  @IsOptional()
  @ApiProperty({ example: new Date(), description: 'Data da última atualização do usuário' })
  deleted_at: Date | null = null;
}
