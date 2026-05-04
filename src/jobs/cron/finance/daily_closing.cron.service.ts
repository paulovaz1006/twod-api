import { Injectable } from '@nestjs/common';
import { UserService } from 'src/modules/user/user.service';
import { CampaignMetricsService } from 'src/modules/campaign-metrics/campaign-metrics.service';
import { SitesService } from 'src/modules/sites/sites.service';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { TbFinanceManagerDailyClosing } from 'src/entities/finance-manager-daily-closing.entity';

@Injectable()
export class DailyClosingCronService {
  constructor(
    private readonly userService: UserService,
    private readonly campaignMetricsService: CampaignMetricsService,
    private readonly sitesService: SitesService,
    @InjectRepository(TbFinanceManagerDailyClosing)
    private readonly dailyClosingRepository: Repository<TbFinanceManagerDailyClosing>,
  ) {}

  async execute(day?: string) {
    const startedAt = Date.now();
    let processDay = day;
    if (!processDay) {
      const yesterday = new Date();
      yesterday.setDate(yesterday.getDate() - 1);
      processDay = yesterday.toISOString().slice(0, 10);
    }

    const targetDate = new Date(`${processDay}T00:00:00Z`);

    if (isNaN(targetDate.getTime())) {
      throw new Error(`Invalid day format: ${processDay}. Use YYYY-MM-DD`);
    }

    // 1. Listar todos os managers
    const listManagers = await this.userService.listManagers();
    const results: any[] = [];

    console.log(
      `[DAILY-CLOSING] Início | dia=${processDay} | gestores=${listManagers.length}`,
    );

    // 2. Para cada manager, gerar o resultado de campanha (sem cache)
    for (
      let managerIndex = 0;
      managerIndex < listManagers.length;
      managerIndex++
    ) {
      const manager = listManagers[managerIndex];
      const managerName =
        (manager as any).name ||
        (manager as any).fullName ||
        (manager as any).username ||
        (manager as any).email ||
        manager.id;
      const listDomains = await this.sitesService.activeViewSitesForUser(
        manager.id,
      );

      const managersRemaining = listManagers.length - (managerIndex + 1);
      console.log(
        `[DAILY-CLOSING] Gestor ${managerIndex + 1}/${listManagers.length} | nome=${managerName} | domínios=${listDomains.length} | gestores_faltando=${managersRemaining}`,
      );

      for (
        let domainIndex = 0;
        domainIndex < listDomains.length;
        domainIndex++
      ) {
        const site = listDomains[domainIndex];
        const domainsRemaining = listDomains.length - (domainIndex + 1);

        console.log(
          `[DAILY-CLOSING] ${processDay} | gestor=${managerName} | domínio ${domainIndex + 1}/${listDomains.length} (${site.domain}) | domínios_faltando=${domainsRemaining}`,
        );

        try {
          const startDate = new Date(targetDate);
          const endDate = new Date(targetDate);
          const campaignResult =
            await this.campaignMetricsService.getFullCampaignReport(
              manager.id,
              site.domain,
              startDate,
              endDate,
              false,
            );
          const roiValue = campaignResult?.summary.roiPercentage;
          const closingData = {
            managerId: String(manager.id),
            domain: site.domain,
            totalRevenue: campaignResult?.summary.totalRevenue ?? 0,
            totalInvestment: campaignResult?.summary.totalInvestment ?? 0,
            totalProfit: campaignResult?.summary.profit ?? 0,
            totalCommission: campaignResult?.summary.profitManager ?? 0,
            roiPercentage:
              typeof roiValue === 'number' && !isNaN(roiValue) ? roiValue : 0,
            totalActiveView: campaignResult?.summary.totalActiveView ?? 0,
            dateReference: startDate,
            createdAt: new Date(),
            updatedAt: new Date(),
          };
          await this.dailyClosingRepository.save(closingData);

          console.log(
            `[DAILY-CLOSING] OK | dia=${processDay} | gestor=${managerName} | domínio=${site.domain}`,
          );

          results.push({
            managerId: manager.id,
            managerName,
            day: processDay,
            domain: site.domain,
            campaignResult,
          });
        } catch (err) {
          console.error(
            `[DAILY-CLOSING] ERRO | dia=${processDay} | gestor=${managerName} | domínio=${site.domain}`,
            err instanceof Error ? err.message : err,
          );
          results.push({
            managerId: manager.id,
            managerName,
            day: processDay,
            domain: site.domain,
            error: err instanceof Error ? err.message : 'Erro desconhecido',
          });
        }
      }
    }

    const durationMs = Date.now() - startedAt;
    console.log(
      `[DAILY-CLOSING] Finalizado | dia=${processDay} | registros=${results.length} | duração_ms=${durationMs}`,
    );

    return results;
  }
}
