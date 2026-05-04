import { ApiProperty } from '@nestjs/swagger';

export class HealthCheckDTO {
  @ApiProperty({ example: 'ok', description: 'Status da API' })
  status: string;
}
