import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { CampaignMetrics } from 'src/entities/campaign-metrics.entity';
import { ReportCampaignMetric } from 'src/entities/report-campaign-metric.entity';
import { ReportCountryCampaignMetric } from 'src/entities/report-country-campaign-metric.entity';
import { PercentGain } from 'src/entities/percent-gain.entity';
import { CampaignMetricsService } from './campaign-metrics.service';
import { CampaignMetricsController } from './campaign-metrics.controller';
import { ActiveViewModule } from '../integrations/active-view/active-view.module';
import { AuthModule } from '../auth/auth.module';
import { EnviromentsModule } from '../enviroments/enviroments.module';
import { MetaModule } from '../integrations/meta/meta.module';
import { SitesModule } from '../sites/sites.module';
import { HttpModule } from '@nestjs/axios';

@Module({
  imports: [
    TypeOrmModule.forFeature([
      CampaignMetrics,
      ReportCampaignMetric,
      ReportCountryCampaignMetric,
      PercentGain,
    ]),
    ActiveViewModule,
    HttpModule,
    AuthModule,
    EnviromentsModule,
    MetaModule,
    SitesModule,
  ],
  providers: [CampaignMetricsService],
  controllers: [CampaignMetricsController],
  exports: [CampaignMetricsService],
})
export class CampaignMetricsModule {}
