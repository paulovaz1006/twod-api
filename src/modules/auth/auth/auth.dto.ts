import { ApiPropertyOptional } from '@nestjs/swagger';

export class AuthDTO {
  id: number;

  @ApiPropertyOptional({ example: 'john.doe', description: 'Login do usuário' })
  login?: string;

  @ApiPropertyOptional({ example: '123456', description: 'Senha do usuário' })
  password?: string;

  @ApiPropertyOptional()
  type?: string;

  @ApiPropertyOptional({
    example: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...',
    description: 'Token JWT gerado após login',
  })
  access_token?: string;
}
