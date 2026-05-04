import {
  Controller,
  Get,
  Headers,
  Param,
  Query,
  UseGuards,
} from '@nestjs/common';
import { AuthService } from 'src/modules/auth/auth/auth.service';
import { InsightsService } from './insight.service';
import { JwtAuthGuard } from 'src/modules/auth/jwt/jwt-auth.guards';

@Controller('meta')
@UseGuards(JwtAuthGuard)
export class InsightsController {
  constructor(
    private readonly insightsService: InsightsService,
    private readonly authService: AuthService,
  ) {}

  // === INSIGHTS DE MÚLTIPLAS CAMPANHAS ===
  @Get('insights')
  async getInsightsByCampaigns(
    @Query('campaignIds') campaignIds: string,
    @Headers('authorization') token: string,
  ) {
    const { user } = await this.authService.decodeToken(token);
    const idsArray = campaignIds.split(',').map((id) => id.trim());
    return this.insightsService.getInsightCampaigns(idsArray, user.id);
  }

  // === INSIGHT DE UMA CAMPANHA ESPECÍFICA ===
  @Get('campaign/:campaignId/insights')
  async getInsightByCampaign(
    @Param('campaignId') campaignId: string,
    @Headers('authorization') token: string,
  ) {
    const { user } = await this.authService.decodeToken(token);
    return this.insightsService.getInsightCampaigns([campaignId], user.id);
  }
}
