import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectDataSource } from '@nestjs/typeorm';
import { DataSource } from 'typeorm';
import { SitesRepository } from './sites.repository';
import { ReportService } from '../integrations/active-view/report/report.service';
import { WordPressPluginsService } from './wordpress-plugins.service';
import { In, IsNull, Not } from 'typeorm';
import { SiteEnrichedResponseDto } from './dto/site-response.dto';
import { SettingSiteManagerDto } from './dto/setting-site-manager.dto';

@Injectable()
export class SitesService {
  constructor(
    private readonly sitesRepository: SitesRepository,
    private readonly activeViewService: ReportService,
    private readonly wordPressPluginsService: WordPressPluginsService,
    @InjectDataSource() private readonly dataSource: DataSource,
  ) {}

  async getListSites(): Promise<any[]> {
    const response = await this.sitesRepository.find();
    return response;
  }

  async setSiteManager(payload: SettingSiteManagerDto) {
    const site = await this.sitesRepository.findOne({
      where: { id: payload.idSite },
    });

    if (!site) {
      throw new NotFoundException(
        `Site com id ${payload.idSite} nao encontrado`,
      );
    }

    if (payload.isActive && !payload.idGestor) {
      throw new BadRequestException(
        'idGestor e obrigatorio quando isActive for true',
      );
    }

    const currentUserIds = Array.isArray(site.user_id)
      ? site.user_id.filter((id): id is number => typeof id === 'number')
      : [];

    const updatedUserIds = payload.isActive
      ? Array.from(new Set([...currentUserIds, payload.idGestor]))
      : currentUserIds.filter((id) => id !== payload.idGestor);

    site.manager_id = payload.isActive ? payload.idGestor : null;
    site.user_id = updatedUserIds;
    site.updated_at = new Date();

    const updatedSite = await this.sitesRepository.save(site);

    return {
      idSite: updatedSite.id,
      idGestor: updatedSite.manager_id,
      user_id: updatedSite.user_id,
      isActive: payload.isActive,
    };
  }

  async activeViewSites(): Promise<any[]> {
    const response = await this.sitesRepository.find({
      where: {
        in_active_view: true,
        order_id: Not(IsNull()),
        gam: Not(IsNull()),
      },
      select: [
        'id',
        'user_id',
        'domain',
        'in_active_view',
        'created_at',
        'updated_at',
        'user_name',
        'user_email',
        'wordpress_api_key',
        'default_language',
        'category',
        'site_type',
        'order_id',
        'gam',
      ],
      order: { domain: 'ASC' },
    });

    return response;
  }

  async activeViewSitesForUser(userId: number): Promise<any[]> {
    return this.sitesRepository
      .createQueryBuilder('site')
      .where('site.in_active_view = true')
      .andWhere(`site.user_id @> :userId`, { userId: `[${userId}]` })
      .getMany();
  }

  async getSitesForUser(userId: number): Promise<any[]> {
    return this.sitesRepository
      .createQueryBuilder('site')
      .where(`site.user_id @> :userId`, { userId: `[${userId}]` })
      .getMany();
  }

  async updateSiteStatusInActiveView(): Promise<void> {
    const listSites: any[] = await this.sitesRepository.find();

    const sitesToActive: string[] = [];
    const sitesToInactive: string[] = [];

    for (const item of listSites) {
      try {
        const reportActiveView = await this.activeViewService.reportKvp(
          item.domain,
        );

        if (reportActiveView?.response) {
          sitesToActive.push(item.domain);
        } else {
          sitesToInactive.push(item.domain);
        }
      } catch (error) {
        console.error(`Erro ao processar site ${item.domain}:`, error);
        sitesToInactive.push(item.domain);
      }
    }

    if (sitesToActive.length > 0) {
      await this.sitesRepository.update(
        { domain: In(sitesToActive) },
        { in_active_view: true },
      );
    }

    if (sitesToInactive.length > 0) {
      await this.sitesRepository.update(
        { domain: In(sitesToInactive) },
        { in_active_view: false },
      );
    }
  }

  /**
   * Retorna todos os sites enriquecidos com métricas do último mês.
   * @param includeTranslation - Se true, busca plugin de tradução por site (sob demanda, pode ser mais lento)
   */
  async getAllSitesEnriched(
    includeTranslation = false,
  ): Promise<SiteEnrichedResponseDto[]> {
    const sites = await this.sitesRepository.find({
      relations: ['manager'],
      order: { domain: 'ASC' },
    });

    const { startDate, endDate } = this.getLastMonthRange();
    const metricsByDomain = await this.getMetricsByDomainLastMonth(
      startDate,
      endDate,
    );

    const wpSitesForTranslation = includeTranslation
      ? sites.filter(
          (s) =>
            s.site_type === 'wp' &&
            s.user_name?.trim() &&
            s.wordpress_api_key?.trim(),
        )
      : [];

    const translationByDomain = includeTranslation
      ? await this.fetchTranslationPluginsInParallel(wpSitesForTranslation)
      : new Map<string, string | null>();

    return sites.map((site) => {
      const cleanDomain = site.domain
        .replace(/^https?:\/\//, '')
        .replace(/\/$/, '');
      const metrics = metricsByDomain.get(site.domain) ?? {
        revenue: 0,
        investment: 0,
        profit: 0,
        commission: 0,
        roi: 0,
      };

      return {
        id: site.id,
        domain: site.domain,
        name: site.name ?? null,
        cover_photo: site.cover_photo ?? null,
        status: site.in_active_view ? 'ativo' : 'inativo',
        manager: site.manager
          ? { id: site.manager.id, email: site.manager.email }
          : null,
        revenue: metrics.revenue,
        investment: metrics.investment,
        profit: metrics.profit,
        commission: metrics.commission,
        roi: metrics.roi,
        price_rule: 'Híbrida',
        translation: includeTranslation
          ? (translationByDomain.get(site.domain) ?? null)
          : null,
        language: site.default_language ?? null,
        one_press_login_url: `https://${cleanDomain}/wp-login.php`,
      } satisfies SiteEnrichedResponseDto;
    });
  }

  private getLastMonthRange(): { startDate: string; endDate: string } {
    const now = new Date();
    const startDate = new Date(now.getFullYear(), now.getMonth() - 1, 1);
    const endDate = new Date(now.getFullYear(), now.getMonth(), 0);
    return {
      startDate: startDate.toISOString().split('T')[0],
      endDate: endDate.toISOString().split('T')[0],
    };
  }

  private async getMetricsByDomainLastMonth(
    startDate: string,
    endDate: string,
  ): Promise<
    Map<
      string,
      {
        revenue: number;
        investment: number;
        profit: number;
        commission: number;
        roi: number;
      }
    >
  > {
    type MetricsRow = {
      domain: string;
      revenue: string;
      investment: string;
      profit: string;
      roi: string;
    };

    const rows = await this.dataSource.query(
      `
      SELECT
        trcm.domain,
        COALESCE(SUM(trcm.revenue), 0)::numeric AS revenue,
        COALESCE(SUM(trcm.investment), 0)::numeric AS investment,
        COALESCE(SUM(trcm.revenue) - SUM(trcm.investment), 0)::numeric AS profit,
        CASE
          WHEN SUM(trcm.investment) > 0
          THEN ((SUM(trcm.revenue) - SUM(trcm.investment)) / NULLIF(SUM(trcm.investment), 0) * 100)
          ELSE 0
        END AS roi
      FROM main_painel.tb_reports_campagins_metrics trcm
      WHERE trcm.date_report >= $1
        AND trcm.date_report <= $2
      GROUP BY trcm.domain
    `,
      [startDate, endDate],
    );

    const map = new Map<
      string,
      {
        revenue: number;
        investment: number;
        profit: number;
        commission: number;
        roi: number;
      }
    >();
    for (const row of rows) {
      map.set(row.domain, {
        revenue: Number(row.revenue),
        investment: Number(row.investment),
        profit: Number(row.profit),
        commission: 0,
        roi: Number(row.roi),
      });
    }
    return map;
  }

  private async fetchTranslationPluginsInParallel(
    sites: Array<{
      domain: string;
      user_name: string;
      wordpress_api_key: string;
    }>,
  ): Promise<Map<string, string | null>> {
    const results = await Promise.all(
      sites.map(async (site) => {
        const plugin = await this.wordPressPluginsService.getTranslationPlugin(
          site.domain,
          site.user_name,
          site.wordpress_api_key,
        );
        return { domain: site.domain, plugin };
      }),
    );
    return new Map(results.map((r) => [r.domain, r.plugin]));
  }

  async setSiteActive(siteId: number, active: boolean) {
    const site = await this.sitesRepository.findOne({ where: { id: siteId } });
    if (!site) {
      throw new NotFoundException(`Site com id ${siteId} não encontrado`);
    }
    site.in_active_view = active;
    site.updated_at = new Date();
    await this.sitesRepository.save(site);
    return {
      id: site.id,
      domain: site.domain,
      in_active_view: site.in_active_view,
      updated_at: site.updated_at,
    };
  }
}
