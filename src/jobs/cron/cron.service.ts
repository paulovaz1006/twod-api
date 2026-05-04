import { Injectable } from '@nestjs/common';
import { Cron } from '@nestjs/schedule';
import { OnModuleInit } from '@nestjs/common';
import { SitesService } from 'src/modules/sites/sites.service';
import { DailyClosingCronService } from './finance/daily_closing.cron.service';
import { DailyFinanceCronService } from './finance/daily-finance-cron.service';
import { CampaignMetricsCron } from './campaign/campaign-metrics-cron.service';
import { EnviromentsService } from 'src/modules/enviroments/enviroments.service';

@Injectable()
export class CronService {
  constructor(
    private readonly sitesService: SitesService,
    private readonly campaignMetricsCron: CampaignMetricsCron,
    private readonly dailyClosingCron: DailyClosingCronService,
    private readonly dailyFinanceCron: DailyFinanceCronService,
    private readonly enviromentsService: EnviromentsService,
  ) {}

  // Executa às 7h da manhã para processar dados de ontem sobre campanhas
  @Cron('0 7 * * *')
  handleCampaignMetricsYesterday() {
    console.log('Executando CRON: Métricas de ontem');
    this.campaignMetricsCron.execute('yesterday');
  }

  // Executa a cada 30 minutos para atualizar os dados de campanha do dia de hoje
  @Cron('*/30 * * * *')
  handleCampaignMetricsRealtime() {
    console.log('Executando CRON: Métricas em tempo real (hoje)');
    this.campaignMetricsCron.execute('realtime');
  }

  // executa a 1 da manhã para processar os dados de fechamento diário do dia anterior de cada gestor
  @Cron('0 1 * * *')
  handleDailyClosingCron() {
    console.log('Executando CRON: Fechamento diário');
    this.dailyClosingCron.execute();
  }

  // Executa à 3h da manhã para salvar as métricas financeiras agregadas do dia anterior
  @Cron('0 3 * * *')
  handleDailyFinanceMetrics() {
    console.log(
      'Executando CRON: Salvando métricas financeiras agregadas do dia anterior',
    );
    this.dailyFinanceCron.execute();
  }
}
