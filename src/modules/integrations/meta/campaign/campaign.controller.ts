import {
  Controller,
  Get,
  Post,
  Delete,
  Patch,
  Headers,
  Param,
  Body,
  Query,
  UseGuards,
} from '@nestjs/common';

import { CampaignService } from './campaign.service';
import { AuthService } from 'src/modules/auth/auth/auth.service';
import { JwtAuthGuard } from 'src/modules/auth/jwt/jwt-auth.guards';

@Controller('meta')
@UseGuards(JwtAuthGuard)
export class CampaignsController {
  constructor(
    private readonly campaignService: CampaignService,
    private readonly authService: AuthService,
  ) {}

  @Get('campaigns')
  async getAllUserCampaigns(
    @Headers('authorization') token: string,
    @Query('status') status?: string,
    @Query('objective') objective?: string,
  ) {
    const { user } = await this.authService.decodeToken(token);
    return this.campaignService.getAllCampaignsForUser(user.id, {
      status,
      objective,
    });
  }

  @Get('account/:accountId/campaigns')
  async getCampaignsByAccount(
    @Param('accountId') accountId: string,
    @Headers('authorization') token: string,
    @Query('status') status?: string,
    @Query('objective') objective?: string,
  ) {
    const { user } = await this.authService.decodeToken(token);
    return this.campaignService.getCampaignsByAccount(accountId, user.id, {
      status,
      objective,
    });
  }

  @Get('account/:accountId/campaign/:campaignId')
  async getCampaignDetail(
    @Param('campaignId') campaignId: string,
    @Headers('authorization') token: string,
  ) {
    const { user } = await this.authService.decodeToken(token);
    const formatID = campaignId.length ? [...campaignId] : [campaignId];
    return this.campaignService.getCampaignDetail(formatID, user.id);
  }

  @Post('account/:accountId/campaigns')
  async createCampaign(
    @Param('accountId') accountId: string,
    @Body() body: any,
    @Headers('authorization') token: string,
  ) {
    const { user } = await this.authService.decodeToken(token);
    return this.campaignService.createCampaign(accountId, user.id, body);
  }

  // === UPDATE ===
  @Patch('campaign/:campaignId')
  async updateCampaign(
    @Param('campaignId') campaignId: string,
    @Body() updates: any,
    @Headers('authorization') token: string,
  ) {
    const { user } = await this.authService.decodeToken(token);
    return this.campaignService.updateCampaign(campaignId, user.id, updates);
  }

  // === DUPLICATE ===
  @Post('campaign/:campaignId/duplicate')
  async duplicateCampaign(
    @Param('campaignId') campaignId: string,
    @Headers('authorization') token: string,
  ) {
    const { user } = await this.authService.decodeToken(token);
    return this.campaignService.duplicateCampaign(campaignId, user.id);
  }

  // === DELETE ===
  @Delete('campaign/:campaignId')
  async deleteCampaign(
    @Param('campaignId') campaignId: string,
    @Headers('authorization') token: string,
  ) {
    const { user } = await this.authService.decodeToken(token);
    return this.campaignService.deleteCampaign(campaignId, user.id);
  }
}
