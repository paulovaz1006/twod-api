import { Controller, Get, Param, Post, Query } from '@nestjs/common';
import { ReportService } from './report.service';

@Controller('active-view')
export class ReportController {
  constructor(
    private readonly reportService: ReportService,
  ) {}
    @Get('report/:domain')
    report(
      @Query('domain') domain: string,
      @Param('startDate') startDate: string,
      @Param('endDate') endDate: string,
    ) {
      const payload = { startDate, endDate };
      this.reportService.report(domain, payload);
    }

    @Get('report/kvp/:domain')
    reportKvp(
      @Query('domain') domain: string,
      @Param('startDate') startDate: string,
      @Param('endDate') endDate: string,
    ) {
      const payload = { startDate, endDate };
      this.reportService.reportKvp(domain, payload);
    }

    @Get('report/session/kvp/:domain')
    reportSessionKvp(
      @Query('domain') domain: string,
      @Param('startDate') startDate: string,
      @Param('endDate') endDate: string,
    ) {
      const payload = { startDate, endDate };
      return this.reportService.reportSessionKvp(domain, payload);
    }

    @Get('report/gam/custom/:domain')
    reportGamCustom(
      @Query('domain') domain: string,
      @Param('startDate') startDate: string,
      @Param('endDate') endDate: string,
    ) {
      const payload = { startDate, endDate };
      return this.reportService.reportGamCustom(domain, payload);
    }
}
