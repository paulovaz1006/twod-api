import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { CronService } from './cron.service';
import { CronController } from './cron.controller';
import { ReportCampaignMetric } from 'src/entities/report-campaign-metric.entity';
import { ReportCountryCampaignMetric } from 'src/entities/report-country-campaign-metric.entity';
import { CampaignMetricsModule } from 'src/modules/campaign-metrics/campaign-metrics.module';
import { SitesModule } from 'src/modules/sites/sites.module';
import { UserModule } from 'src/modules/user/user.module';
import { EnviromentsModule } from 'src/modules/enviroments/enviroments.module';
import { DailyClosingCronService } from './finance/daily_closing.cron.service';
import { TbFinanceManagerDailyClosing } from 'src/entities/finance-manager-daily-closing.entity';
import { DailyFinanceCronService } from './finance/daily-finance-cron.service';
import { FinanceModule } from 'src/modules/finance/finance.module';
import { CampaignMetricsCron } from './campaign/campaign-metrics-cron.service';

@Module({
  imports: [
    TypeOrmModule.forFeature([
      ReportCampaignMetric,
      ReportCountryCampaignMetric,
      TbFinanceManagerDailyClosing,
    ]),
    CampaignMetricsModule,
    SitesModule,
    UserModule,
    EnviromentsModule,
    FinanceModule,
  ],
  controllers: [CronController],
  providers: [
    CronService,
    CampaignMetricsCron,
    DailyClosingCronService,
    DailyFinanceCronService,
  ],
  exports: [
    CronService,
    CampaignMetricsCron,
    DailyClosingCronService,
    DailyFinanceCronService,
  ],
})
export class CronModule {}
