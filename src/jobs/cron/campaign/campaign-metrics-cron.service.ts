import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { CampaignMetricsService } from 'src/modules/campaign-metrics/campaign-metrics.service';
import { SitesService } from 'src/modules/sites/sites.service';
import { UserService } from 'src/modules/user/user.service';
import { ReportCampaignMetric } from 'src/entities/report-campaign-metric.entity';
import { ReportCountryCampaignMetric } from 'src/entities/report-country-campaign-metric.entity';

@Injectable()
export class CampaignMetricsCron {
  constructor(
    private readonly metricsService: CampaignMetricsService,
    private readonly userService: UserService,
    private readonly sitesService: SitesService,
    @InjectRepository(ReportCampaignMetric)
    private readonly reportCampaignRepository: Repository<ReportCampaignMetric>,
    @InjectRepository(ReportCountryCampaignMetric)
    private readonly reportCountryRepository: Repository<ReportCountryCampaignMetric>,
  ) {}

  private formatDuration(ms: number): string {
    const totalSeconds = Math.floor(ms / 1000);
    const minutes = Math.floor(totalSeconds / 60);
    const seconds = totalSeconds % 60;
    if (minutes > 0) {
      return `${minutes}m ${seconds}s`;
    }
    return `${seconds}s`;
  }

  async execute(
    mode: 'yesterday' | 'historical' | 'realtime' = 'yesterday',
    startDate?: string,
    endDate?: string,
    adminIdOverride?: string | number,
  ) {
    const startTime = Date.now();

    let adminId = adminIdOverride;
    if (!adminId) {
      const getAdmin = await this.userService.getAdmin();
      const adminRecord = Array.isArray(getAdmin) ? getAdmin[0] : getAdmin;
      adminId = adminRecord?.id ?? adminRecord?.id_user ?? adminRecord?.idUser;
      if (!adminId) {
        throw new Error('Admin ID não encontrado para execução do CRON');
      }
    }

    try {
      let result;

      if (mode === 'historical') {
        if (startDate && endDate) {
          result = await this.processHistorical(adminId, startDate, endDate);
        } else {
          result = await this.processHistorical(adminId);
        }
      } else if (mode === 'realtime') {
        result = await this.processRealtime(adminId);
      } else {
        result = await this.processYesterday(adminId);
      }

      return {
        success: true,
        saved: true,
        mode,
        ...result,
      };
    } finally {
    }
  }

  private async processYesterday(adminId: string | number) {
    const target = new Date();
    target.setHours(0, 0, 0, 0);
    target.setDate(target.getDate() - 1); // Ontem
    const startDate = new Date(target);
    const endDate = new Date(target);

    return this.processCampaigns(adminId, startDate, endDate);
  }

  private async processHistorical(
    adminId: string | number,
    startDateStr?: string,
    endDateStr?: string,
  ) {
    if (startDateStr && endDateStr) {
      // Processa o range informado, começando pela data final
      const startDate = new Date(startDateStr);
      const endDate = new Date(endDateStr);
      let totalCampanhasSalvas = 0;
      let totalDiasProcessados = 0;
      // Loop de datas: começa pela data final, vai até a inicial
      const currentDate = new Date(endDate);
      currentDate.setHours(0, 0, 0, 0);
      const startDateNormalized = new Date(startDate);
      startDateNormalized.setHours(0, 0, 0, 0);
      while (currentDate >= startDateNormalized) {
        const dayStart = new Date(currentDate);
        const dayEnd = new Date(currentDate);
        const result = await this.processCampaigns(adminId, dayStart, dayEnd);
        totalCampanhasSalvas += result.campanhasSalvas;
        totalDiasProcessados++;
        currentDate.setDate(currentDate.getDate() - 1);
      }
      return {
        totalDiasProcessados,
        totalCampanhasSalvas,
      };
    } else {
      // Calcular o range de datas
      const hoje = new Date();
      const dataInicio = new Date(hoje);
      dataInicio.setHours(0, 0, 0, 0);
      dataInicio.setDate(dataInicio.getDate() - 91); // 90 dias atrás
      const dataFim = new Date(hoje);
      dataFim.setHours(0, 0, 0, 0);
      dataFim.setDate(dataFim.getDate() - 0); // Anteontem

      const getSitesUser = await this.sitesService.activeViewSites();

      let totalCampanhasSalvas = 0;
      let totalDiasProcessados = 0;

      // Loop de 90 dias, começando pela data final (anteontem)
      for (let daysAgo = 0; daysAgo <= 89; daysAgo++) {
        const target = new Date();
        target.setHours(0, 0, 0, 0);
        target.setDate(target.getDate() - daysAgo);
        const startDate = new Date(target);
        const endDate = new Date(target);
        const result = await this.processCampaigns(adminId, startDate, endDate);

        totalCampanhasSalvas += result.campanhasSalvas;
        totalDiasProcessados++;
      }

      return {
        totalDiasProcessados,
        totalCampanhasSalvas,
      };
    }
  }

  private async processRealtime(adminId: string | number) {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const startDate = new Date(today);
    const endDate = new Date(today);
    return this.processCampaigns(adminId, startDate, endDate);
  }

  private async processCampaigns(
    adminId: string | number,
    startDate: Date,
    endDate: Date,
  ) {
    const getSitesUser = await this.sitesService.activeViewSites();

    let sitesProcessados = 0;
    let sitesComErro = 0;
    let campanhasSalvas = 0;
    const sitesComSucesso: string[] = [];
    const sitesSemResultado: string[] = [];
    const sitesComFalha: string[] = [];

    const totalSites = getSitesUser.length;
    let processedSites = 0;
    for (const site of getSitesUser) {
      processedSites++;
      const currentDateStr = startDate.toISOString().split('T')[0];
      console.log(
        `Processando site ${processedSites}/${totalSites} (restam: ${totalSites - processedSites}) - domain: ${site.domain} - data: ${currentDateStr}`,
      );
      const domain = site.domain ?? '';

      try {
        const getFullCampaignReport =
          await this.metricsService.getFullCampaignReport(
            adminId,
            site.domain,
            startDate,
            endDate,
            false,
          );
        const campaignItems = getFullCampaignReport.data ?? [];
        if (campaignItems.length === 0) {
          // Salvar registro zerado quando não há campanhas
          try {
            const postId = `no-campaign-${domain}-${startDate.toISOString().split('T')[0]}`;
            const dayStart = new Date(startDate);
            dayStart.setHours(0, 0, 0, 0);
            const dayEnd = new Date(endDate);
            dayEnd.setHours(23, 59, 59, 999);

            const dateReportStr = startDate.toISOString().split('T')[0];
            const existingCampaign = await this.reportCampaignRepository
              .createQueryBuilder('campaign')
              .where('campaign.postId = :postId', {
                postId,
              })
              .andWhere('campaign.domain = :domain', { domain })
              .andWhere('campaign.date_report = :dateReportStr', {
                dateReportStr,
              })
              .getOne();
            if (existingCampaign !== null) {
              existingCampaign.url = '';
              existingCampaign.segment = '';
              existingCampaign.countriesTotals = 0;
              existingCampaign.revenue = 0;
              existingCampaign.investment = 0;
              existingCampaign.cpc = 0;
              existingCampaign.ctr = 0;
              existingCampaign.ecpm = 0;
              existingCampaign.impressions = 0;
              existingCampaign.profit = 0;
              existingCampaign.roi = 0;
              existingCampaign.activeViewValue = 0;
              existingCampaign.dateReport = startDate;
              existingCampaign.defaultUrl = existingCampaign.defaultUrl || '';

              await this.reportCampaignRepository.save(existingCampaign);
            } else {
              const campaignReportData = this.reportCampaignRepository.create({
                postId,
                url: '',
                segment: '',
                countriesTotals: 0,
                revenue: 0,
                investment: 0,
                cpc: 0,
                ctr: 0,
                ecpm: 0,
                impressions: 0,
                profit: 0,
                roi: 0,
                activeViewValue: 0,
                domain,
                dateReport: startDate,
              });

              await this.reportCampaignRepository.save(campaignReportData);
            }
          } catch (error) {
            console.error(`  ✗ Erro ao salvar registro zerado:`, error.message);
          }

          sitesSemResultado.push(site.domain);
          sitesComSucesso.push(site.domain);
          continue;
        }

        if (campaignItems.length > 0) {
          // Salvar campanhas na tabela tb_reports_campaigns_metrics
          for (const campaign of campaignItems) {
            try {
              let existingCampaign: ReportCampaignMetric | null = null;

              const dayStart = new Date(startDate);
              dayStart.setHours(0, 0, 0, 0);
              const dayEnd = new Date(endDate);
              dayEnd.setHours(23, 59, 59, 999);

              // Buscar campanha existente usando date_report como string
              const dateReportStr = startDate.toISOString().split('T')[0];

              existingCampaign = await this.reportCampaignRepository
                .createQueryBuilder('campaign')
                .where('campaign.postId = :postId', {
                  postId: campaign.id,
                })
                .andWhere('campaign.domain = :domain', { domain })
                .andWhere('campaign.date_report = :dateReportStr', {
                  dateReportStr,
                })
                .getOne();

              if (existingCampaign != undefined || existingCampaign != null) {
                existingCampaign.url = campaign.url ?? '';
                existingCampaign.segment = campaign.segment;
                existingCampaign.countriesTotals = campaign.countriesTotals;
                existingCampaign.revenue = campaign.totalRevenue || 0;
                existingCampaign.investment = campaign.totalInvestment;
                existingCampaign.cpc = campaign.cpc;
                existingCampaign.ctr = campaign.ctr;
                existingCampaign.ecpm = campaign.ecpm;
                existingCampaign.impressions = campaign.impressions;
                existingCampaign.profit = campaign.profit;
                existingCampaign.roi = campaign.roi;
                existingCampaign.activeViewValue =
                  campaign.activeViewValue ?? 0;
                // Manter como Date, não sobrescrever com string
                existingCampaign.dateReport = startDate;
                existingCampaign.defaultUrl =
                  campaign.defaultUrl ?? 'Falha ao gerar URL';

                // Garantir que o registro atualizado mantenha o mesmo ID
                const campaignReport = await this.reportCampaignRepository.save(
                  {
                    ...existingCampaign,
                    id: existingCampaign.id,
                    dateReport: startDate.toISOString().split('T')[0],
                  },
                );

                // Salvar/atualizar cada country individualmente
                if (campaign.countries && campaign.countries.length > 0) {
                  for (const country of campaign.countries) {
                    const dateReportStr = startDate.toISOString().split('T')[0];

                    const existingCountry =
                      await this.reportCountryRepository.findOne({
                        where: {
                          postId: campaign.id,
                          country: country.country,
                          domain,
                          dateReport: dateReportStr,
                        },
                      });

                    if (existingCountry != null) {
                      console.log(
                        `Atualizando country: postId=${campaign.id}, country=${country.country}, domain=${domain}, dateReport=${dateReportStr}`,
                      );
                      await this.reportCountryRepository.save({
                        ...existingCountry,
                        postReportId: campaignReport.id,
                        postId: campaign.id,
                        revenue: country.revenue,
                        investment: country.investment,
                        cpc: country.cpc,
                        ctr: country.ctr,
                        ecpm: country.ecpm,
                        impressions: country.impressions,
                        profit: country.profit,
                        roi: country.roi,
                        activeViewValue: country.activeViewValue ?? 0,
                        defaultUrl:
                          country.defaultUrl ?? campaign.defaultUrl ?? '',
                        dateReport: dateReportStr,
                      });
                    } else {
                      console.log(
                        `Criando country: postId=${campaign.id}, country=${country.country}, domain=${domain}, dateReport=${dateReportStr}`,
                      );
                      const newCountry = this.reportCountryRepository.create({
                        postReportId: campaignReport.id,
                        postId: campaign.id,
                        country: country.country,
                        revenue: country.revenue,
                        investment: country.investment,
                        cpc: country.cpc,
                        ctr: country.ctr,
                        ecpm: country.ecpm,
                        impressions: country.impressions,
                        profit: country.profit,
                        roi: country.roi,
                        activeViewValue: country.activeViewValue ?? 0,
                        defaultUrl:
                          country.defaultUrl ?? campaign.defaultUrl ?? '',
                        domain,
                        dateReport: dateReportStr,
                      });
                      await this.reportCountryRepository.save(newCountry);
                    }
                  }
                }
              } else {
                const campaignReportData = this.reportCampaignRepository.create(
                  {
                    postId: campaign.id,
                    url: campaign.url ?? '',
                    segment: campaign.segment,
                    countriesTotals: campaign.countriesTotals,
                    revenue: campaign.totalRevenue || 0,
                    investment: campaign.totalInvestment,
                    cpc: campaign.cpc,
                    ctr: campaign.ctr,
                    ecpm: campaign.ecpm,
                    impressions: campaign.impressions,
                    profit: campaign.profit,
                    roi: campaign.roi,
                    activeViewValue: campaign.activeViewValue ?? 0,
                    defaultUrl: campaign.defaultUrl ?? 'Falha ao gerar URL',
                    domain,
                    dateReport: startDate.toISOString().split('T')[0],
                  },
                );

                const campaignReport =
                  await this.reportCampaignRepository.save(campaignReportData);

                if (campaign.countries && campaign.countries.length > 0) {
                  for (const country of campaign.countries) {
                    const dateReportStr = startDate.toISOString().split('T')[0];
                    const newCountry = this.reportCountryRepository.create({
                      postReportId: campaignReport.id,
                      postId: campaign.id,
                      country: country.country,
                      revenue: country.revenue,
                      investment: country.investment,
                      cpc: country.cpc,
                      ctr: country.ctr,
                      ecpm: country.ecpm,
                      impressions: country.impressions,
                      profit: country.profit,
                      roi: country.roi,
                      activeViewValue: country.activeViewValue ?? 0,
                      domain,
                      dateReport: dateReportStr,
                    });
                    await this.reportCountryRepository.save(newCountry);
                  }
                }
              }

              campanhasSalvas++;
            } catch (error) {
              console.error(
                `    ✗ Erro ao salvar campanha ${campaign.id}:`,
                error.message,
              );
              console.error(`       Stack: ${error.stack}`);
            }
          }
        }

        sitesComSucesso.push(site.domain);
        console.log(`  ✓ Site ${site.domain} processado com sucesso`);
      } catch (error) {
        // Mensagem de erro apenas para campanha 5041
        // Não é possível saber o campaign.id aqui, então não loga
        sitesComFalha.push(site.domain);
        sitesComErro++;
      }

      sitesProcessados++;
    }

    return {
      success: true,
      sitesProcessados,
      sitesComErro,
      campanhasSalvas,
      sitesComSucesso,
      sitesSemResultado,
      sitesComFalha,
    };
  }
}
