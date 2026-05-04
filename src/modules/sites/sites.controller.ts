import {
  Body,
  Controller,
  Get,
  Headers,
  Patch,
  Query,
  UseGuards,
} from '@nestjs/common';
import { AuthService } from 'src/modules/auth/auth/auth.service';
import { JwtAuthGuard } from 'src/modules/auth/jwt/jwt-auth.guards';
import { SitesService } from './sites.service';
import { WordPressPluginsService } from './wordpress-plugins.service';
import { SettingSiteManagerDto } from './dto/setting-site-manager.dto';

@Controller('sites')
@UseGuards(JwtAuthGuard)
export class SitesController {
  constructor(
    private readonly sitesService: SitesService,
    private readonly authService: AuthService,
    private readonly wordPressPluginsService: WordPressPluginsService,
  ) {}

  @Get('/active-view')
  async getFullCampaignReport(@Headers('authorization') token: string) {
    const { user } = await this.authService.decodeToken(token);
    return this.sitesService.activeViewSites();
  }

  @Get('/active-view-for-user')
  async activeViewSitesForUser(@Headers('authorization') token: string) {
    const { user, profile } = await this.authService.decodeToken(token);

    if (profile.name === 'admin') {
      return this.sitesService.activeViewSites();
    }
    return this.sitesService.activeViewSitesForUser(Number(user.id));
  }

  @Get()
  async getAllSites(
    @Headers('authorization') token: string,
    @Query('includeTranslation') includeTranslation?: string,
  ) {
    await this.authService.decodeToken(token);
    const includeTranslationFlag =
      includeTranslation === 'true' || includeTranslation === '1';
    return this.sitesService.getAllSitesEnriched(includeTranslationFlag);
  }

  @Get('/list-painel')
  async getListSites(@Headers('authorization') token: string) {
    await this.authService.decodeToken(token);
    return this.sitesService.getListSites();
  }

  @Patch('/setting-sites')
  async settingSites(
    @Headers('authorization') token: string,
    @Body() payload: SettingSiteManagerDto,
  ) {
    await this.authService.decodeToken(token);
    return this.sitesService.setSiteManager(payload);
  }

  @Get('/plugins-audit')
  async getPluginsAudit(
    @Headers('authorization') token: string,
    @Query('sites') sites?: string,
    @Query('activeOnly') activeOnly?: string,
  ) {
    await this.authService.decodeToken(token);
    const sitesFilter = sites
      ? sites
          .split(',')
          .map((s) => s.trim())
          .filter(Boolean)
      : undefined;
    const activeOnlyFilter = activeOnly === 'true' || activeOnly === '1';
    return this.wordPressPluginsService.getPluginsAudit(
      sitesFilter,
      activeOnlyFilter,
    );
  }

  @Patch('/active')
  async setSiteActive(
    @Headers('authorization') token: string,
    @Body() payload: { siteId: number; active: boolean },
  ) {
    await this.authService.decodeToken(token);
    return await this.sitesService.setSiteActive(
      payload.siteId,
      payload.active,
    );
  }
}
