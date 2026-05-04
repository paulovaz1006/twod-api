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
import { TeamsService, TeamContext } from './teams.service';
import { CreateTeamDto } from './dto/create-team.dto';
import { UpdateTeamDto } from './dto/update-team.dto';

@ApiTags('Teams')
@Controller('teams')
@UseGuards(JwtAuthGuard)
export class TeamsController {
  constructor(
    private readonly teamsService: TeamsService,
    private readonly authService: AuthService,
  ) {}

  private async getContext(authHeader: string): Promise<TeamContext> {
    const { user, profile } = await this.authService.decodeToken(authHeader);
    return {
      userId: Number(user.id),
      profileName: profile?.name ?? 'user',
    };
  }

  @Post()
  @ApiOperation({ summary: 'Cria uma equipe' })
  @ApiResponse({ status: 201, description: 'Equipe criada com sucesso' })
  @ApiResponse({ status: 403, description: 'Sem permissão' })
  async create(
    @Headers('authorization') authHeader: string,
    @Body() dto: CreateTeamDto,
  ) {
    const ctx = await this.getContext(authHeader);
    return this.teamsService.create(dto, ctx);
  }

  @Get()
  @ApiOperation({ summary: 'Lista equipes conforme permissões do usuário' })
  @ApiResponse({ status: 200, description: 'Lista de equipes' })
  async findAll(@Headers('authorization') authHeader: string) {
    const ctx = await this.getContext(authHeader);
    return this.teamsService.findAll(ctx);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Busca equipe por ID' })
  @ApiResponse({ status: 200, description: 'Equipe encontrada' })
  @ApiResponse({ status: 404, description: 'Equipe não encontrada' })
  @ApiResponse({ status: 403, description: 'Sem permissão' })
  async findOne(
    @Headers('authorization') authHeader: string,
    @Param('id', ParseIntPipe) id: number,
  ) {
    const ctx = await this.getContext(authHeader);
    return this.teamsService.findOne(id, ctx);
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Atualiza uma equipe' })
  @ApiResponse({ status: 200, description: 'Equipe atualizada' })
  @ApiResponse({ status: 403, description: 'Sem permissão' })
  async update(
    @Headers('authorization') authHeader: string,
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: UpdateTeamDto,
  ) {
    const ctx = await this.getContext(authHeader);
    return this.teamsService.update(id, dto, ctx);
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Remove uma equipe (soft delete)' })
  @ApiResponse({ status: 200, description: 'Equipe removida' })
  @ApiResponse({ status: 403, description: 'Sem permissão' })
  async remove(
    @Headers('authorization') authHeader: string,
    @Param('id', ParseIntPipe) id: number,
  ) {
    const ctx = await this.getContext(authHeader);
    await this.teamsService.remove(id, ctx);
    return { deleted: true };
  }
}
