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
import { JwtAuthGuard } from 'src/modules/auth/jwt/jwt-auth.guards';
import { AuthService } from 'src/modules/auth/auth/auth.service';
import { AdsService } from './ads.service';

@Controller('meta')
@UseGuards(JwtAuthGuard)
export class AdsController {
  constructor(
    private readonly adsService: AdsService,
    private readonly authService: AuthService,
  ) {}

  // === LISTAR ANÚNCIOS DE MÚLTIPLAS CAMPANHAS ===
  @Get('ads')
  async getAdsByCampaigns(
    @Query('campaignIds') campaignIds: string,
    @Headers('authorization') token: string,
  ) {
    const { user } = await this.authService.decodeToken(token);
    const idsArray = campaignIds.split(',').map((id) => id.trim());
    return this.adsService.getAdsCampaign(idsArray);
  }

  // === LISTAR ANÚNCIOS DE UMA CAMPANHA ESPECÍFICA ===
  @Get('campaign/:campaignId/ads')
  async getAdsByCampaign(
    @Param('campaignId') campaignId: string,
    @Headers('authorization') token: string,
  ) {
    const { user } = await this.authService.decodeToken(token);
    return this.adsService.getAdsCampaign([campaignId]);
  }

  // === BUSCAR UM ANÚNCIO ESPECÍFICO ===
  @Get('ad/:adId')
  async getAdById(
    @Param('adId') adId: string,
    @Headers('authorization') token: string,
  ) {
    const { user } = await this.authService.decodeToken(token);
    return this.adsService.getAdById(adId);
  }

  // === CRIAR NOVO ANÚNCIO ===
  @Post('account/:accountId/ads')
  async createAd(
    @Param('accountId') accountId: string,
    @Body() body: any,
    @Headers('authorization') token: string,
  ) {
    const { user } = await this.authService.decodeToken(token);
    return this.adsService.createAd(accountId, body);
  }

  // === ATUALIZAR ANÚNCIO ===
  @Patch('ad/:adId')
  async updateAd(
    @Param('adId') adId: string,
    @Body() updates: any,
    @Headers('authorization') token: string,
  ) {
    const { user } = await this.authService.decodeToken(token);
    return this.adsService.updateAd(adId, updates);
  }

  // === DUPLICAR ANÚNCIO ===
  @Post('ad/:adId/duplicate')
  async duplicateAd(
    @Param('adId') adId: string,
    @Headers('authorization') token: string,
  ) {
    const { user } = await this.authService.decodeToken(token);
    return this.adsService.duplicateAd(adId);
  }

  // === DELETAR ANÚNCIO ===
  @Delete('ad/:adId')
  async deleteAd(
    @Param('adId') adId: string,
    @Headers('authorization') token: string,
  ) {
    const { user } = await this.authService.decodeToken(token);
    return this.adsService.deleteAd(adId);
  }
}
