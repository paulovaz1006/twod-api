import { Module } from '@nestjs/common';
import { AuthorizationService } from './authorization/authorization.service';
import { HttpModule } from '@nestjs/axios';
import { AuthorizationController } from './authorization/authorization.controller';
import { EnviromentsModule } from '../../enviroments/enviroments.module';
import { AuthModule } from '../../auth/auth.module';
import { AdsService } from './ads/ads.service';
import { CampaignService } from './campaign/campaign.service';
import { InsightsService } from './insight/insight.service';
import { AccountsController } from './accounts/accounts.controller';
import { AccountsService } from './accounts/accounts.service';
import { CampaignsController } from './campaign/campaign.controller';
import { AdsetController } from './adset/adset.controller';
import { InsightsController } from './insight/insight.controller';
import { AdsetService } from './adset/adset.service';
import { MetaRepository } from './meta.repository';
import { ActiveViewModule } from '../active-view/active-view.module';
import { ReportService } from '../active-view/report/report.service';
import { SitesModule } from 'src/modules/sites/sites.module';

@Module({
  imports: [HttpModule, EnviromentsModule, AuthModule, ActiveViewModule, SitesModule],
  controllers: [
    AuthorizationController, 
    AccountsController, 
    CampaignsController,
    AdsetController,
    InsightsController
  ],
  providers: [
    AuthorizationService, 
    AdsService, 
    CampaignService, 
    InsightsService, 
    MetaRepository, 
    AccountsService,
    CampaignService,
    AdsetService,
    InsightsService,
    ReportService
  ],
  exports: [
    AuthorizationService, 
    AdsService, 
    CampaignService, 
    InsightsService, 
    MetaRepository, 
    AccountsService,
    CampaignService,
    AdsetService,
    InsightsService,
    ReportService
  ]
})
export class MetaModule {}
