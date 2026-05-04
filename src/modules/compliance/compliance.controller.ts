import {
  Body,
  Controller,
  Delete,
  Get,
  Headers,
  Param,
  ParseIntPipe,
  Patch,
  Post,
  UseGuards,
} from '@nestjs/common';
import { ApiOperation, ApiResponse, ApiTags } from '@nestjs/swagger';
import { JwtAuthGuard } from 'src/modules/auth/jwt/jwt-auth.guards';
import { AuthService } from '../auth/auth/auth.service';
import { ComplianceService } from './compliance.service';
import { CreateComplianceDto } from './dto/create-compliance.dto';
import { UpdateComplianceDto } from './dto/update-compliance.dto';

@ApiTags('Compliance')
@Controller('compliance')
@UseGuards(JwtAuthGuard)
export class ComplianceController {
  constructor(
    private readonly complianceService: ComplianceService,
    private readonly authService: AuthService,
  ) {}

  @Get()
  @ApiOperation({ summary: 'Lista todos os casos de compliance com índices' })
  @ApiResponse({ status: 200, description: 'Lista de casos com índices agregados' })
  async findAll(@Headers('authorization') token: string) {
    await this.authService.decodeToken(token);
    return this.complianceService.findAll();
  }

  @Get(':id')
  @ApiOperation({ summary: 'Busca caso de compliance por ID' })
  @ApiResponse({ status: 200, description: 'Caso de compliance encontrado' })
  @ApiResponse({ status: 404, description: 'Compliance não encontrado' })
  async findOne(@Param('id', ParseIntPipe) id: number) {
    return this.complianceService.findOne(id);
  }

  @Post()
  @ApiOperation({ summary: 'Cria um novo caso de compliance' })
  @ApiResponse({ status: 201, description: 'Caso de compliance criado com sucesso' })
  async create(
    @Body() payload: CreateComplianceDto,
    @Headers('authorization') token: string,
  ) {
    const { user } = await this.authService.decodeToken(token);
    return this.complianceService.create(payload, Number(user.id));
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Atualiza um caso de compliance' })
  @ApiResponse({ status: 200, description: 'Caso de compliance atualizado' })
  @ApiResponse({ status: 404, description: 'Compliance não encontrado' })
  async update(
    @Param('id', ParseIntPipe) id: number,
    @Body() payload: UpdateComplianceDto,
  ) {
    return this.complianceService.update(id, payload);
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Remove um caso de compliance' })
  @ApiResponse({ status: 200, description: 'Caso de compliance removido' })
  @ApiResponse({ status: 404, description: 'Compliance não encontrado' })
  async remove(@Param('id', ParseIntPipe) id: number) {
    return this.complianceService.remove(id);
  }
}
