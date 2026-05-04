import { Injectable } from '@nestjs/common';
import { HttpService } from '@nestjs/axios';
import { firstValueFrom } from 'rxjs';
import { MetaRepository } from '../meta.repository';
import { AuthorizationService } from 'src/modules/integrations/meta/authorization/authorization.service';
import { EnviromentsService } from 'src/modules/enviroments/enviroments.service';

@Injectable()
export class InsightsService {
  private readonly apiUrl;

  constructor(
    private readonly http: HttpService,
    private readonly enviromentsService: EnviromentsService,
    private readonly metaRepository: MetaRepository,
    private readonly authorizationService: AuthorizationService,
  ) {
    this.apiUrl = this.enviromentsService.getMetaCredentials().metaGraphUrl;
  }

  async getInsightCampaigns(
    campaignIds: string[],
    userId: string | number,
    dateMeta?: { since: string; until: string },
  ): Promise<Record<string, any>> {
    const accessToken =
      await this.authorizationService.getMetaTokenUser(userId);

    try {
      // -----------------------------------------------
      // 1) Insights agregados (sem breakdown)
      // -----------------------------------------------
      const fields =
        'insights{spend,impressions,clicks,cpc,ctr,cpm,cost_per_result,actions,action_values,conversion_values,date_start,date_stop}';
      const encodedFields = encodeURIComponent(fields);

      let url = `${this.apiUrl}?ids=${campaignIds.join(
        ',',
      )}&access_token=${accessToken}&fields=${encodedFields}`;

      const allInsights: Record<string, any> = {};

      // Loop para buscar todas as páginas
      while (url) {
        const { data } = await firstValueFrom(this.http.get(url));

        if (data) {
          // Mesclar os resultados
          Object.assign(allInsights, data);
        }

        // Próxima página ou null
        url = data.paging?.next || null;
      }

      const data = allInsights;

      // -----------------------------------------------
      // 2) Insights por país
      // -----------------------------------------------
      const countryRequests = campaignIds.map(async (id) => {
        let countryUrl = `${this.apiUrl}/${id}/insights?fields=spend,impressions,clicks,cpc,ctr,cpm,actions,action_values&breakdowns=country&access_token=${accessToken}&time_range={'since': '${dateMeta?.since}','until':'${dateMeta?.until}'}`;

        const allCountryData: any[] = [];

        try {
          // Loop para buscar todas as páginas
          while (countryUrl) {
            const res = await firstValueFrom(this.http.get(countryUrl));
            if (res.data?.data) {
              allCountryData.push(...res.data.data);
            }
            countryUrl = res.data.paging?.next || null;
          }
          return { id, data: allCountryData };
        } catch {
          return { id, data: [] };
        }
      });

      const countryResults = await Promise.all(countryRequests);

      // Mapa rápido: campaignId -> lista de países
      const countryMap: Record<string, any[]> = {};
      for (const item of countryResults) {
        countryMap[item.id] = item.data;
      }

      // -----------------------------------------------
      // 3) Combinar tudo
      // -----------------------------------------------
      const insightsResult: Record<string, any> = {};

      for (const id of campaignIds) {
        const campaignObj = data[id];
        if (!campaignObj?.insights?.data?.length) continue;

        const insightsList = [...campaignObj.insights.data].sort(
          (a, b) =>
            new Date(b.date_start).getTime() - new Date(a.date_start).getTime(),
        );

        const latest = insightsList[0];

        // -----------------------------------------------
        // 4) Mapear países → CountriesDTO[]
        // -----------------------------------------------
        const countries = (countryMap[id] || [])
          .filter((row) => {
            return Number(row.spend) > 0;
          })
          .map((row) => {
            const spend = Number(row.spend);
            const revenueAction = row?.action_values?.find(
              (a) =>
                a.action_type === 'omni_purchase' ||
                a.action_type === 'purchase',
            );
            const revenue = Number(revenueAction?.value || 0);

            const profit = revenue - spend;
            const roi = spend > 0 ? (profit / spend) * 100 : 0;

            return {
              country: row.country,
              revenue,
              investment: spend,
              cpc: Number(row.cpc || 0),
              ctr: Number(row.ctr || 0),
              url: `https://facebook.com/ads/country/${row.country}`, // opcional
              ecpm: Number(row.cpm || 0),
              impressions: Number(row.impressions || 0),
              profit,
              roi,
            };
          });

        // -----------------------------------------------
        // 5) Resultado final do ID da campanha
        // -----------------------------------------------
        insightsResult[id] = {
          idCampaign: id,
          ctr: Number(latest.ctr || 0),
          cpm: Number(latest.cpm || 0),
          spend: Number(latest.spend || 0),
          cpc: Number(latest.cpc || 0),
          clicks: Number(latest.clicks || 0),
          impressions: Number(latest.impressions || 0),
          dateStart: latest.date_start || null,
          dateStop: latest.date_stop || null,
          actions: latest.actions || [],
          costPerResult: Array.isArray(latest.cost_per_result)
            ? latest.cost_per_result.map((i) => i?.value || 0)
            : [],
          resultInsight: Array.isArray(latest.actions)
            ? latest.actions
                .filter(
                  (a) => a.action_type === 'offsite_conversion.fb_pixel_custom',
                )
                .map((a) => Number(a.value || 0))
            : [],

          // ← NOVO CAMPO AQUI
          countries,
        };
      }

      return insightsResult;
    } catch (error) {
      console.error('Erro ao buscar insights:', error.message);
      throw new Error('Erro ao buscar insights de campanhas');
    }
  }
}
