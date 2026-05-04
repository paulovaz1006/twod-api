import { Controller, HttpCode, Get } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiCreatedResponse } from '@nestjs/swagger';
import { HealthCheckDTO } from './healthCheck.dto';

@ApiTags('healthcheck')
@Controller('/healthcheck')
export class HealthCheckController {
  @Get()
  @HttpCode(201)
  @ApiOperation({ summary: 'Verificar se a API está saudável' })
  @ApiCreatedResponse({
    description: 'A API respondeu com sucesso (status criado)',
    type: HealthCheckDTO,
  })
  create(): HealthCheckDTO {
    return { status: 'ok' };
  }
}
