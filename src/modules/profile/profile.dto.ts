import { ApiProperty } from '@nestjs/swagger';

export class ProfileDTO {
  @ApiProperty({ example: '123.456.789-00', description: 'CPF do usuário' })
  cpf: string;

  @ApiProperty({ example: 'user@email.com', description: 'E-mail do usuário' })
  email: string;

  @ApiProperty({ example: '+55 11 99999-9999', description: 'Telefone do usuário' })
  phone: string;

  @ApiProperty({ example: 'Empresa X', description: 'Nome da empresa' })
  company: string;

  @ApiProperty({ example: '12.345.678/0001-90', description: 'CNPJ da empresa' })
  cnpj: string;

  @ApiProperty({ example: 'Administrador', description: 'Perfil do usuário' })
  profile: string;

  profile_id?: number;
}
