import { Module } from '@nestjs/common';
import { ReportsController } from './report.controller';
import { ReportService } from './report.service';
import { CampaignMetricsModule } from 'src/modules/campaign-metrics/campaign-metrics.module';

@Module({
  imports: [CampaignMetricsModule],
  providers: [ReportService],
  controllers: [ReportsController],
  exports: [ReportService],
})
export class ReportModule {}
