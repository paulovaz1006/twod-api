import { Injectable } from '@nestjs/common';
import { HttpService } from '@nestjs/axios';
import { firstValueFrom } from 'rxjs';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import {
  CampaignMetricsResponseDTO,
  CampaignMetricsSummaryDTO,
  MetricsDTO,
} from '../integrations/meta/meta.dto';
import { AdsService } from '../integrations/meta/ads/ads.service';
import { CampaignService } from '../integrations/meta/campaign/campaign.service';
import { InsightsService } from '../integrations/meta/insight/insight.service';
import { EnviromentsService } from '../enviroments/enviroments.service';
import { ReportService } from '../integrations/active-view/report/report.service';
import { SitesService } from '../sites/sites.service';
import { ReportCampaignMetric } from 'src/entities/report-campaign-metric.entity';
import { PercentGain } from 'src/entities/percent-gain.entity';
import { ReportCountryCampaignMetric } from 'src/entities/report-country-campaign-metric.entity';

/* =====================================================
 * TIPOS
 * ===================================================== */

type CountryAggregate = {
  countryCode: string;
  name: string;
  revenue: number;
  impressions: number;
  ecpmFromMetric?: number;
};

type ActiveViewAggregate = {
  countries: CountryAggregate[];
  countriesMap: Map<string, CountryAggregate>;
  totalRevenue: number;
  totalImpressions: number;
  totalEcpm: number;
};

type InsightCountry = {
  country: string;
  investment?: number;
  ctr?: number;
  cpc?: number;
};

const COMMON_SUBDOMAINS = new Set(['www']);
const COMMON_TLDS = new Set([
  'com',
  'net',
  'org',
  'br',
  'io',
  'co',
  'app',
  'site',
]);

/* =====================================================
 * SERVICE
 * ===================================================== */

@Injectable()
export class CampaignMetricsService {
  constructor(
    @InjectRepository(ReportCampaignMetric)
    private readonly reportCampaignMetricRepository: Repository<ReportCampaignMetric>,
    @InjectRepository(PercentGain)
    private readonly percentGainRepository: Repository<PercentGain>,
    private readonly campaignService: CampaignService,
    private readonly adsService: AdsService,
    private readonly insightsService: InsightsService,
    private readonly envService: EnviromentsService,
    private readonly activeViewService: ReportService,
    private readonly sitesService: SitesService,
    private readonly httpService: HttpService,
    @InjectRepository(ReportCampaignMetric)
    private readonly reportCampaignRepository: Repository<ReportCampaignMetric>,
    @InjectRepository(ReportCountryCampaignMetric)
    private readonly reportCountryRepository: Repository<ReportCountryCampaignMetric>,
  ) {}

  private formatTime(ms: number): string {
    const minutes = Math.floor(ms / 60000);
    const seconds = ((ms % 60000) / 1000).toFixed(2);
    if (minutes > 0) {
      return `${minutes}m ${seconds}s`;
    }
    return `${seconds}s`;
  }

  /* =====================================================
   * ACTIVE VIEW (GAM)
   * ===================================================== */

  private buildActiveViewMap(
    response: any[],
  ): Record<string, ActiveViewAggregate> {
    const map: Record<string, ActiveViewAggregate> = {};

    for (const row of response) {
      const postId = this.normalizePostId(
        row['CUSTOM_CRITERIA']?.split('=')[1],
      );
      if (!postId) continue;

      const countryCode = this.normalizeCountryCode(row['COUNTRY_CODE']);
      const countryName = row['COUNTRY_NAME'] ?? 'Unknown';

      const impressions =
        Number(row['AD_EXCHANGE_LINE_ITEM_LEVEL_IMPRESSIONS']) || 0;

      const revenue =
        (Number(row['AD_EXCHANGE_LINE_ITEM_LEVEL_REVENUE']) || 0) / 1_000_000;

      const rowEcpmMetricMicros =
        Number(row['AD_EXCHANGE_LINE_ITEM_LEVEL_AVERAGE_ECPM']) || 0;

      const rowEcpmMetric =
        rowEcpmMetricMicros > 0 ? rowEcpmMetricMicros / 1_000_000 : null;

      if (!map[postId]) {
        map[postId] = {
          countries: [],
          countriesMap: new Map(),
          totalRevenue: 0,
          totalImpressions: 0,
          totalEcpm: 0,
        };
      }

      const aggregate = map[postId];
      let country = aggregate.countriesMap.get(countryCode);

      if (!country) {
        country = {
          countryCode,
          name: countryName,
          revenue: 0,
          impressions: 0,
        };
        aggregate.countriesMap.set(countryCode, country);
        aggregate.countries.push(country);
      }

      const previousImpressions = country.impressions;

      if (rowEcpmMetric !== null) {
        const totalImpressions = previousImpressions + impressions;
        country.ecpmFromMetric =
          totalImpressions > 0
            ? ((country.ecpmFromMetric ?? 0) * previousImpressions +
                rowEcpmMetric * impressions) /
              totalImpressions
            : rowEcpmMetric;
      }

      country.revenue += revenue;
      country.impressions += impressions;

      aggregate.totalRevenue += revenue;
      aggregate.totalImpressions += impressions;
    }

    for (const postId in map) {
      const item = map[postId];
      item.totalEcpm =
        item.totalImpressions > 0
          ? (item.totalRevenue / item.totalImpressions) * 1000
          : 0;
    }

    return map;
  }

  /* =====================================================
   * MÉTODO PRINCIPAL
   * ===================================================== */

  async getFullCampaignReport(
    userId: string | number,
    siteCampaign: string,
    startDate?: Date,
    endDate?: Date,
    useCache = true,
  ): Promise<CampaignMetricsResponseDTO> {
    const today = new Date();
    endDate ??= today;
    startDate ??= new Date(today.setDate(today.getDate() - 30));

    const adjustedStart = new Date(startDate);
    adjustedStart.setDate(adjustedStart.getDate());
    const adjustedEnd = new Date(endDate);
    adjustedEnd.setDate(adjustedEnd.getDate());

    const datePayload = {
      startDate: adjustedStart.toISOString().split('T')[0],
      endDate: adjustedEnd.toISOString().split('T')[0],
    };

    const profitManagerPercent = await this.getProfitManagerPercent(userId);
    if (useCache) {
      const cacheSql = `
        select 
          trcm.id,
          trcm.post_id,
          trcm.url,
          trcm.segment,
          trcm.countries_totals,
          trcm.revenue,
          trcm.investment,
          trcm.cpc,
          trcm.ctr,
          trcm.ecpm,
          trcm.impressions,
          trcm.profit,
          trcm.roi,
          trcm.created_at,
          trcm.updated_at,
          trcm.domain,
          trcm.date_report,
          trcm.active_view_value,
          trcm.default_url,
          (
            select json_agg(row_to_json(c))
            from (
              select distinct on (t.country)
                t.id,
                t.post_report_id,
                (t.country || ' - ' || co.name_pt) as country,
                t.revenue,
                t.investment,
                t.cpc,
                t.ctr,
                t.ecpm,
                t.impressions,
                t.profit,
                t.roi,
                t.created_at,
                t.domain,
                t.date_report,
                t.active_view_value,
                t.default_url
              from main_painel.tb_reports_countries_campagins_metrics t
              left join main_painel.tb_country co
                on co.acronym = t.country
              where t.post_report_id = trcm.id
                and t.domain = trcm.domain
                and t.date_report = trcm.date_report
              order by t.country, t.created_at desc
            ) c
          ) as countries
        from main_painel.tb_reports_campagins_metrics trcm
        where trcm.domain = $1
          and trcm.date_report >= $2
          and trcm.date_report <= $3
          and trcm.post_id not like '%no-campaign%';
      `;

      const cacheParams = [
        siteCampaign,
        datePayload.startDate,
        datePayload.endDate,
      ];

      const cachedReports = await this.reportCampaignMetricRepository.query(
        cacheSql,
        cacheParams,
      );

      if (cachedReports && cachedReports.length > 0) {
        const getInfoSiteCampaign = await this.sitesService
          .getListSites()
          .then((sites) => sites.find((s) => s.domain === siteCampaign));

        const cachedResult = await Promise.all(
          cachedReports.map(async (row: any) => {
            if (String(row.post_id).includes('no-campaign')) {
              return {
                id: row.post_id,
                url: row.url || undefined,
                default_url: undefined,
                segment: row.segment || '',
                totalRevenue: 0,
                totalInvestment: 0,
                totalInvestmentCountries: 0,
                totalCtr: 0,
                impressions: 0,
                cpc: 0,
                ctr: 0,
                ecpm: 0,
                profit: 0,
                roi: 0,
                activeViewValue: 0,
                countriesTotals: 0,
                countries: [],
              };
            }

            let default_url: string | undefined = row.default_url;
            if (
              !default_url &&
              getInfoSiteCampaign?.user_name &&
              getInfoSiteCampaign?.wordpress_api_key &&
              /^\d+$/.test(String(row.post_id))
            ) {
              default_url = await this.fetchPostLinkFromWordPress(
                row.domain,
                String(row.post_id),
                getInfoSiteCampaign.user_name,
                getInfoSiteCampaign.wordpress_api_key,
              );
            }
            default_url = default_url ?? 'Falha ao gerar URL';

            let countries: any[] = [];
            if (row.countries) {
              if (Array.isArray(row.countries)) {
                countries = row.countries;
              } else {
                try {
                  countries = JSON.parse(row.countries);
                } catch {
                  countries = [];
                }
              }
            }

            const normalizedCountries = countries
              .map((country) => ({
                country: country.country,
                revenue: Number(country.revenue || 0),
                impressions: Number(country.impressions || 0),
                investment: Number(country.investment || 0),
                ctr: Number(country.ctr || 0),
                cpc: Number(country.cpc || 0),
                ecpm: Number(country.ecpm || 0),
                profit: Number(country.profit || 0),
                roi: Number(country.roi || 0),
                activeViewValue: Number(country.active_view_value || 0),
                defaultUrl: country.default_url || default_url,
              }))
              .filter(
                (country) =>
                  !(
                    Number(Number(country.revenue || 0).toFixed(2)) === 0 &&
                    Number(Number(country.investment || 0).toFixed(2)) === 0
                  ),
              );

            return {
              id: row.post_id,
              url: row.url || undefined,
              default_url,
              segment: row.segment || '',
              totalRevenue: Number(row.revenue || 0),
              totalInvestment: Number(row.investment || 0),
              totalInvestmentCountries: Number(row.investment || 0),
              totalCtr: Number(row.ctr || 0),
              impressions: Number(row.impressions || 0),
              cpc: Number(row.cpc || 0),
              ctr: Number(row.ctr || 0),
              ecpm: Number(row.ecpm || 0),
              profit: Number(row.profit || 0),
              roi: Number(row.roi || 0),
              activeViewValue: Number(row.active_view_value || 0),
              countriesTotals: Number(
                row.countries_totals || normalizedCountries.length,
              ),
              countries: normalizedCountries,
            };
          }),
        );

        return {
          data: cachedResult,
          summary: this.buildSummary(cachedResult, profitManagerPercent),
        };
      }
    }
    const campaignGroups =
      await this.campaignService.getAllCampaignsForUser(userId);
    const twodGroups = campaignGroups?.filter((g) =>
      g.account?.name?.toLowerCase().includes('twod'),
    );
    const getInfoSiteCampaign = await this.sitesService
      .getListSites()
      .then((sites) => sites.find((s) => s.domain === siteCampaign));
    const getInfoSiteCampaignTimezone =
      siteCampaign.includes('twodcompany') && siteCampaign.includes('01')
        ? 'pacific'
        : getInfoSiteCampaign.timezone;

    /* ================= ACTIVE VIEW ================= */
    const report = await this.activeViewService.reportGamCustom(
      siteCampaign,
      datePayload,
      getInfoSiteCampaign.order_id,
      getInfoSiteCampaign.gam,
      getInfoSiteCampaignTimezone,
    );

    const activeViewMap = this.buildActiveViewMap(report?.response ?? []);

    const validPostIds = new Set(Object.keys(activeViewMap));
    if (!validPostIds.size) {
      return {
        data: [],
        summary: this.buildSummary([], profitManagerPercent),
      };
    }

    /* ================= CAMPANHAS ================= */

    const campaigns = campaignGroups
      ?.filter((accountCampaign) => {
        const accountName = accountCampaign.account.name;

        // Extrai a parte do site do nome da conta (ex: "SHI-Blog.Heerus-03" -> "blog.heerus")
        const accountParts = accountName.split('-');
        const sitePart = accountParts[1]; // Ex: "Blog" de "Blog.Heerus"

        if (accountParts.length && sitePart !== undefined) {
          const normalizedSiteCampaign = this.normalizeSiteKey(siteCampaign);
          const normalizedSitePart = this.normalizeSiteKey(sitePart);
          const match = normalizedSiteCampaign === normalizedSitePart;

          return match;
        }
      })
      .flatMap((g) => g.campaigns)
      .filter((c) => {
        return validPostIds.has(this.normalizePostId(c.name?.split(',')[0])!);
      });
    if (!campaigns?.length) {
      return {
        data: [],
        summary: this.buildSummary([], profitManagerPercent),
      };
    }

    const campaignIds = campaigns.map((c) => c.id);

    const metaDate = {
      since: datePayload.endDate,
      until: datePayload.endDate,
    };

    /* ================= META PIPELINE ================= */
    const metaData = await this.fetchInBatches(
      campaignIds,
      async (ids) => {
        const [details, insights, ads] = await Promise.all([
          this.campaignService.getCampaignDetail(ids, userId, metaDate),
          this.insightsService.getInsightCampaigns(ids, userId, metaDate),
          this.adsService.getAdsCampaign(ids, userId, metaDate),
        ]);

        const merged: Record<string, any> = {};
        for (const id of ids) {
          merged[id] = {
            detail: details?.[id],
            insight: insights?.[id],
            ad: ads?.[id],
          };
        }
        return merged;
      },
      25,
      3,
    );

    const totalCampaigns = campaignIds.length;
    let processed = 0;
    const processingDate = datePayload.endDate;
    const result = (
      await Promise.all(
        campaignIds.map(async (id, idx) => {
          processed++;
          console.log(
            `Processando campanha ${processed}/${totalCampaigns} (restam: ${totalCampaigns - processed}) - id: ${id} - data: ${processingDate}`,
          );
          const adInfo = metaData[id]?.ad;
          const detail = metaData[id]?.detail;
          const [postIdRaw] = detail?.name?.split(',') ?? [];
          const postId = this.normalizePostId(postIdRaw);

          let defaultUrl = await this.resolveSiteUrl(
            adInfo,
            userId,
            siteCampaign,
          );
          if (
            !defaultUrl &&
            getInfoSiteCampaign?.user_name &&
            getInfoSiteCampaign?.wordpress_api_key &&
            postId &&
            /^\d+$/.test(postId)
          ) {
            defaultUrl = await this.fetchPostLinkFromWordPress(
              siteCampaign,
              postId,
              getInfoSiteCampaign.user_name,
              getInfoSiteCampaign.wordpress_api_key,
            );
          }

          const postDomain = await this.resolvePostDomain(adInfo, userId);
          const resultBuild = this.buildCampaignResult(
            id,
            detail,
            metaData[id]?.insight,
            adInfo,
            activeViewMap,
            postDomain,
            defaultUrl,
            siteCampaign,
          );
          return resultBuild;
        }),
      )
    ).filter(
      (c): c is MetricsDTO =>
        Boolean(c) &&
        !(
          Number(c?.totalRevenue || 0) === 0 &&
          Number(c?.totalInvestment || 0) === 0
        ),
    );

    return {
      data: result,
      summary: this.buildSummary(result, profitManagerPercent),
    };
  }

  /* =====================================================
   * HELPERS
   * ===================================================== */

  private normalizePostId(postId?: string | null): string | null {
    return postId ? postId.trim().toLowerCase() : null;
  }

  private normalizeCountryCode(countryCode?: string | null): string {
    if (!countryCode) return 'UN';
    const code = countryCode.trim().toUpperCase();
    return code ? code.slice(0, 2) : 'UN';
  }

  private normalizeSiteKey(value: string): string {
    const cleaned = value
      .toLowerCase()
      .replace(/^https?:\/\//, '')
      .replace(/\/.*$/, '');

    const rawParts = cleaned
      .split('.')
      .map((part) => part.trim())
      .filter((part) => part.length > 0);

    if (rawParts.length >= 2 && rawParts[0] === 'blog') {
      const blogParts = [...rawParts];
      if (
        blogParts.length >= 3 &&
        COMMON_TLDS.has(blogParts[blogParts.length - 1])
      ) {
        blogParts.pop();
      }

      return blogParts.slice(0, 2).join('.');
    }

    const parts = rawParts.filter((part) => !COMMON_SUBDOMAINS.has(part));

    if (parts.length >= 2 && COMMON_TLDS.has(parts[parts.length - 1])) {
      parts.pop();
    }

    return parts.length > 0 ? parts[parts.length - 1] : cleaned;
  }

  private async resolvePostDomain(
    adInfo: any,
    userId: string | number,
  ): Promise<string | undefined> {
    const directLink = adInfo?.creative?.object_story_spec?.link_data?.link;
    const directDomain = this.extractDomain(directLink);
    if (directDomain) return directDomain;

    const storyId = adInfo?.creative?.effective_object_story_id;
    if (!storyId) return undefined;

    try {
      const storyLink = await this.adsService.getStoryLink(storyId, userId);
      return this.extractDomain(storyLink);
    } catch {
      return undefined;
    }
  }

  private extractDomain(url?: string): string | undefined {
    if (!url) return undefined;

    try {
      const parsed = new URL(url);
      return parsed.hostname.replace(/^www\./, '');
    } catch {
      return undefined;
    }
  }

  private isUrlFromSite(url: string, siteDomain: string): boolean {
    const domain = this.extractDomain(url);
    if (!domain) return false;
    const norm = (d: string) => d.toLowerCase().replace(/^www\./, '');
    return norm(domain) === norm(siteDomain);
  }

  private async resolveSiteUrl(
    adInfo: any,
    userId: string | number,
    siteDomain: string,
  ): Promise<string | undefined> {
    const directLink = adInfo?.creative?.object_story_spec?.link_data?.link;
    if (directLink && this.isUrlFromSite(directLink, siteDomain)) {
      return directLink;
    }

    const storyId = adInfo?.creative?.effective_object_story_id;
    if (storyId) {
      try {
        const storyLink = await this.adsService.getStoryLink(storyId, userId);
        if (storyLink && this.isUrlFromSite(storyLink, siteDomain)) {
          return storyLink;
        }
      } catch {
        /* ignore */
      }
    }

    return undefined;
  }

  private async fetchPostLinkFromWordPress(
    domain: string,
    postId: string,
    user_name: string,
    wordpress_api_key: string,
  ): Promise<string | undefined> {
    if (!/^\d+$/.test(postId)) return undefined;
    if (!user_name || !wordpress_api_key) return undefined;

    const cleanDomain = domain.replace(/^https?:\/\//, '').replace(/\/$/, '');
    const url = `https://${cleanDomain}/wp-json/wp/v2/posts/${postId}`;
    const auth = Buffer.from(`${user_name}:${wordpress_api_key}`).toString(
      'base64',
    );

    try {
      const response = await firstValueFrom(
        this.httpService.get<{ link?: string }>(url, {
          headers: { Authorization: `Basic ${auth}` },
          timeout: 10000,
        }),
      );
      return response.data?.link;
    } catch {
      return undefined;
    }
  }

  private buildSummary(
    items: MetricsDTO[],
    profitManagerPercent: number,
  ): CampaignMetricsSummaryDTO {
    let totalRevenue = 0;
    let totalInvestment = 0;

    for (const item of items) {
      if (!item?.countries?.length) continue;

      for (const country of item.countries) {
        totalRevenue += Number(country.revenue || 0);
        totalInvestment += Number(country.investment || 0);
      }
    }

    // 🔥 SEM ARREDONDAR
    const activeViewValueRaw = totalRevenue * 0.1;

    const totalProfitRaw = totalRevenue - totalInvestment - activeViewValueRaw;

    const profitManagerRaw = (totalProfitRaw * profitManagerPercent) / 100;

    const finalProfitRaw = totalProfitRaw - profitManagerRaw;

    return {
      totalRevenue: this.round2(totalRevenue),
      totalInvestment: this.round2(totalInvestment),
      profitManager: this.round2(profitManagerRaw),
      profit: this.round2(finalProfitRaw),
      roiPercentage: this.round2((finalProfitRaw / totalInvestment) * 100 - 10),
      totalActiveView: this.round2(activeViewValueRaw),
    };
  }
  private async getProfitManagerPercent(
    userId: string | number,
  ): Promise<number> {
    const percentGain = await this.percentGainRepository.findOne({
      where: { idUser: Number(userId) },
      order: { updatedAt: 'DESC' },
    });

    const percent = Number(percentGain?.percent ?? 10);
    return Number.isFinite(percent) ? percent : 10;
  }

  private truncateTo2(value: number): number {
    return Math.floor(value * 100) / 100;
  }

  private round2(value: number): number {
    return Number(value.toFixed(2));
  }

  private buildCampaignResult(
    campaignId: string,
    detail: any,
    insight: any,
    adInfo: any,
    activeViewMap: Record<string, ActiveViewAggregate>,
    postDomain?: string,
    defaultUrl?: string,
    siteDomain?: string,
  ): MetricsDTO | null {
    if (!detail || !insight) return null;

    const [postIdRaw, segment] = detail.name?.split(',') ?? [];
    const postId = this.normalizePostId(postIdRaw);
    if (!postId) return null;

    const activeView = activeViewMap[postId];
    if (!activeView) return null;

    const metaCountriesMap: Map<string, InsightCountry> = new Map(
      (insight.countries || []).map((c: InsightCountry) => [
        this.normalizeCountryCode(c.country),
        c,
      ]),
    );

    /* =====================================================
     * COUNTRIES
     * ===================================================== */

    const countries = activeView.countries
      .map((c) => {
        const meta = metaCountriesMap.get(c.countryCode);

        const revenue = Number(c.revenue || 0);
        const investment = Number(meta?.investment || 0);

        // 🔥 NÃO ARREDONDA NO MEIO
        const activeViewFeeRaw = revenue * 0.1;
        const profitRaw = revenue - investment - activeViewFeeRaw;

        const roiRaw = investment > 0 ? (profitRaw / investment) * 100 : 0;

        return {
          country: c.countryCode,
          revenue,
          impressions: Number(c.impressions || 0),
          ecpm: c.impressions > 0 ? (revenue / c.impressions) * 1000 : 0,
          ctr: Number(meta?.ctr || 0),
          investment,
          cpc: Number(meta?.cpc || 0),
          activeViewValueRaw: activeViewFeeRaw,
          profitRaw,
          roiRaw,
        };
      })
      .filter(
        (country) => !(country.revenue === 0 && country.investment === 0),
      );

    /* =====================================================
     * TOTAIS (SEM ARREDONDAR)
     * ===================================================== */

    const totalRevenue = countries.reduce((sum, c) => sum + c.revenue, 0);

    const totalInvestment = countries.reduce((sum, c) => sum + c.investment, 0);

    const totalImpressions = countries.reduce(
      (sum, c) => sum + c.impressions,
      0,
    );

    const totalEcpm =
      totalImpressions > 0 ? (totalRevenue / totalImpressions) * 1000 : 0;

    const totalCtrSum = countries.reduce((sum, c) => sum + c.ctr, 0);
    const totalCpcSum = countries.reduce((sum, c) => sum + c.cpc, 0);

    const avgCtr = countries.length > 0 ? totalCtrSum / countries.length : 0;

    const avgCpc = countries.length > 0 ? totalCpcSum / countries.length : 0;

    // 🔥 SEM ARREDONDAR
    const activeViewValueRaw = totalRevenue * 0.1;
    const totalProfitRaw = totalRevenue - totalInvestment - activeViewValueRaw;

    const totalRoiRaw =
      totalInvestment > 0 ? (totalProfitRaw / totalInvestment) * 100 : 0;

    const siteUrl = defaultUrl ?? 'Falha ao gerar URL';

    /* =====================================================
     * RETORNO (ARREDONDA SOMENTE AQUI)
     * ===================================================== */

    return {
      id: postId,
      segment,
      url: this.resolveAdUrl(adInfo?.creative),
      defaultUrl: siteUrl,
      postDomain,

      totalInvestment: this.round2(totalInvestment),
      totalRevenue: this.round2(totalRevenue),
      impressions: this.round2(totalImpressions),
      ecpm: this.round2(totalEcpm),
      totalCtr: this.round2(avgCtr),
      cpc: this.round2(avgCpc),
      ctr: this.round2(avgCtr),

      profit: this.round2(totalProfitRaw),
      roi: this.round2(totalRoiRaw),
      activeViewValue: this.round2(activeViewValueRaw),

      countries: countries.map((c) => ({
        country: c.country,
        revenue: this.round2(c.revenue),
        investment: this.round2(c.investment),
        impressions: this.round2(c.impressions),
        ecpm: this.round2(c.ecpm),
        ctr: this.round2(c.ctr),
        cpc: this.round2(c.cpc),
        activeViewValue: this.round2(c.activeViewValueRaw),
        profit: this.round2(c.profitRaw),
        roi: this.round2(c.roiRaw),
      })),

      countriesTotals: countries.length,
      totalInvestmentCountries: this.round2(totalInvestment),
    };
  }

  private async fetchInBatches<T>(
    ids: string[],
    fn: (ids: string[]) => Promise<T>,
    batchSize = 25,
    concurrency = 3,
  ): Promise<Record<string, any>> {
    const results: Record<string, any> = {};
    let index = 0;

    const workers = Array.from({ length: concurrency }).map(async () => {
      while (index < ids.length) {
        const start = index;
        index += batchSize;

        const batch = ids.slice(start, start + batchSize);
        const data = await fn(batch);
        Object.assign(results, data);
      }
    });

    await Promise.all(workers);
    return results;
  }

  private resolveAdUrl(creative?: any): string | undefined {
    if (!creative) return undefined;

    if (creative.effective_object_story_id) {
      const [pageId, postId] = creative.effective_object_story_id.split('_');
      return `https://www.facebook.com/${pageId}/posts/${postId}`;
    }

    if (creative.id) {
      return `https://www.facebook.com/ads/library/?id=${creative.id}`;
    }

    return undefined;
  }
}
