import {
  Controller,
  Get,
  Post,
  Patch,
  Delete,
  Param,
  Body,
  Headers,
  Query,
  UseGuards,
} from '@nestjs/common';
import { JwtAuthGuard } from '../../../auth/jwt/jwt-auth.guards';
import { AuthService } from 'src/modules/auth/auth/auth.service';
import { AdsetService } from './adset.service';

@Controller('meta')
@UseGuards(JwtAuthGuard)
export class AdsetController {
  constructor(
    private readonly adsetService: AdsetService,
    private readonly authService: AuthService,
  ) {}

  // === LISTAR ADSETS DE MÚLTIPLAS CAMPANHAS ===
  @Get('adsets')
  async getAdSetsByCampaigns(
    @Query('campaignIds') campaignIds: string,
    @Headers('authorization') token: string,
  ) {
    const { user } = await this.authService.decodeToken(token);
    const idsArray = campaignIds.split(',').map((id) => id.trim());
    return this.adsetService.getAdSetsCampaign(idsArray);
  }

  // === LISTAR ADSETS DE UMA CAMPANHA ESPECÍFICA ===
  @Get('campaign/:campaignId/adsets')
  async getAdSetsByCampaign(
    @Param('campaignId') campaignId: string,
    @Headers('authorization') token: string,
  ) {
    const { user } = await this.authService.decodeToken(token);
    return this.adsetService.getAdSetsCampaign([campaignId]);
  }

  // === BUSCAR UM ADSET ESPECÍFICO ===
  @Get('adset/:adsetId')
  async getAdSetById(
    @Param('adsetId') adsetId: string,
    @Headers('authorization') token: string,
  ) {
    const { user } = await this.authService.decodeToken(token);
    return this.adsetService.getAdSetById(adsetId);
  }

  // === CRIAR NOVO ADSET ===
  @Post('account/:accountId/adsets')
  async createAdSet(
    @Param('accountId') accountId: string,
    @Body() body: any,
    @Headers('authorization') token: string,
  ) {
    const { user } = await this.authService.decodeToken(token);
    return this.adsetService.createAdSet(accountId, body);
  }

  // === ATUALIZAR ADSET ===
  @Patch('adset/:adsetId')
  async updateAdSet(
    @Param('adsetId') adsetId: string,
    @Body() updates: any,
    @Headers('authorization') token: string,
  ) {
    const { user } = await this.authService.decodeToken(token);
    return this.adsetService.updateAdSet(adsetId, updates);
  }

  // === DUPLICAR ADSET ===
  @Post('adset/:adsetId/duplicate')
  async duplicateAdSet(
    @Param('adsetId') adsetId: string,
    @Headers('authorization') token: string,
  ) {
    const { user } = await this.authService.decodeToken(token);
    return this.adsetService.duplicateAdSet(adsetId);
  }

  // === DELETAR ADSET ===
  @Delete('adset/:adsetId')
  async deleteAdSet(
    @Param('adsetId') adsetId: string,
    @Headers('authorization') token: string,
  ) {
    const { user } = await this.authService.decodeToken(token);
    return this.adsetService.deleteAdSet(adsetId);
  }
}
