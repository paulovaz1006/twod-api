import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { UserModule } from './modules/user/user.module';
import { AuthModule } from './modules/auth/auth.module';
import { ConfigModule } from '@nestjs/config';
import { EnviromentsModule } from './modules/enviroments/enviroments.module';
import { EnviromentsService } from './modules/enviroments/enviroments.service';
import { ProfileModule } from './modules/profile/profile.module';
import { CampaignMetricsModule } from './modules/campaign-metrics/campaign-metrics.module';
import { ReportModule } from './modules/report/report.module';
import { HealthCheckModule } from './modules/healthCheck/healthCheck.module';
import { NotifyModule } from './modules/notify/notify.module';
import { ShortUrlModule } from './modules/short-url/short-url.module';
import { ElevenLabsModule } from './modules/integrations/elevenLabs/eleven-labs.module';
import { MetaModule } from './modules/integrations/meta/meta.module';
import { FeatureFlagsModule } from './modules/featureFlags/featureFlags.module';
import { ActiveViewModule } from './modules/integrations/active-view/active-view.module';
import { SitesModule } from './modules/sites/sites.module';
import { ScheduleModule } from '@nestjs/schedule';
import { InvestorModule } from './modules/investor/investor.module';
import { CronModule } from './jobs/cron/cron.module';
import { DashboardModule } from './modules/dashboard/dashboard.module';
import { TicketModule } from './modules/ticket/ticket.module';
import { FinanceModule } from './modules/finance/finance.module';
import { TeamsModule } from './modules/teams/teams.module';
import { ComplianceModule } from './modules/compliance/compliance.module';

@Module({
  imports: [
    ScheduleModule.forRoot(),
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: [`.env.${process.env.NODE_ENV || 'development'}`, '.env'],
    }),
    TypeOrmModule.forRootAsync({
      imports: [ConfigModule, EnviromentsModule],
      inject: [EnviromentsService],
      useFactory: (enviromentsService: EnviromentsService) => {
        const dbCreds = enviromentsService.getDBCredentials();
        const isLocalhost =
          dbCreds.host === 'localhost' || dbCreds.host === '127.0.0.1';
        return {
          type: dbCreds.type as 'postgres',
          host: dbCreds.host,
          port: dbCreds.port,
          username: dbCreds.username,
          password: dbCreds.password,
          database: dbCreds.database,
          entities: [__dirname + '/**/*.entity{.ts,.js}'],
          migrations: [__dirname + '/migrations/**/*{.ts,.js}'],
          synchronize: false,
          ssl: isLocalhost ? false : { rejectUnauthorized: false },
        };
      },
    }),
    UserModule,
    AuthModule,
    EnviromentsModule,
    ProfileModule,
    CampaignMetricsModule,
    ReportModule,
    HealthCheckModule,
    NotifyModule,
    ShortUrlModule,
    ElevenLabsModule,
    MetaModule,
    FeatureFlagsModule,
    ActiveViewModule,
    SitesModule,
    InvestorModule,
    CronModule,
    DashboardModule,
    TicketModule,
    FinanceModule,
    TeamsModule,
    ComplianceModule,
  ],
  controllers: [],
  providers: [],
})
export class AppModule {}
