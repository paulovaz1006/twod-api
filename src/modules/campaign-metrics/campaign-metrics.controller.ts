import {
  Controller,
  Get,
  Headers,
  Param,
  Query,
  UseGuards,
} from '@nestjs/common';
import { AuthService } from 'src/modules/auth/auth/auth.service';
import { CampaignMetricsService } from './campaign-metrics.service';
import { CampaignMetricsResponseDTO } from '../integrations/meta/meta.dto';
import { JwtAuthGuard } from 'src/modules/auth/jwt/jwt-auth.guards';

@Controller('campaigns')
@UseGuards(JwtAuthGuard)
export class CampaignMetricsController {
  constructor(
    private readonly metricsService: CampaignMetricsService,
    private readonly authService: AuthService,
  ) {}

  @Get('metrics/:siteCampaign')
  async getFullCampaignReport(
    @Param('siteCampaign') siteCampaign: string,
    @Query('start_date') startDate: Date,
    @Query('end_date') endDate: Date,
    @Query('use_cache') useCache: boolean,
    @Headers('authorization') token: string,
  ): Promise<CampaignMetricsResponseDTO> {
    const { user } = await this.authService.decodeToken(token);
    return this.metricsService.getFullCampaignReport(
      user.id,
      siteCampaign,
      startDate,
      endDate,
      useCache,
    );
  }
}
