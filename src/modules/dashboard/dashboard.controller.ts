import { Controller, Get, Headers, Query, UseGuards } from '@nestjs/common';
import { JwtAuthGuard } from 'src/modules/auth/jwt/jwt-auth.guards';
import { AuthService } from 'src/modules/auth/auth/auth.service';
import { DashboardService } from './dashboard.service';

@Controller('dashboard')
@UseGuards(JwtAuthGuard)
export class DashboardController {
  constructor(
    private readonly dashboardService: DashboardService,
    private readonly authService: AuthService,
  ) {}

  @Get('cards')
  async getDashboardCards(
    @Query('start_date') startDate: string,
    @Query('end_date') endDate: string,
    @Query('sites') sites: string[] | string,
    @Headers('authorization') token: string,
  ) {
    await this.authService.decodeToken(token);
    const domains = this.normalizeDomains(sites);
    return this.dashboardService.getDashboardCards(startDate, endDate, domains);
  }

  @Get('charts')
  async getDashboardCharts(
    @Query('start_date') startDate: string,
    @Query('end_date') endDate: string,
    @Query('sites') sites: string[] | string,
    @Headers('authorization') token: string,
  ) {
    await this.authService.decodeToken(token);
    const domains = this.normalizeDomains(sites);
    return this.dashboardService.getDashboardCharts(
      startDate,
      endDate,
      domains,
    );
  }

  @Get('table')
  async getDashboardTable(
    @Query('start_date') startDate: string,
    @Query('end_date') endDate: string,
    @Query('sites') sites: string[] | string,
    @Headers('authorization') token: string,
  ) {
    await this.authService.decodeToken(token);
    const domains = this.normalizeDomains(sites);
    return this.dashboardService.getDashboardTable(startDate, endDate, domains);
  }

  private normalizeDomains(sites?: string[] | string): string[] | undefined {
    if (!sites) return undefined;

    const values = Array.isArray(sites) ? sites : sites.split(',');
    const domains = values.map((value) => value.trim()).filter(Boolean);
    return domains.length > 0 ? domains : [];
  }
}
