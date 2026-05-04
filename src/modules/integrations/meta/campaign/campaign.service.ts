import { Injectable } from '@nestjs/common';
import { HttpService } from '@nestjs/axios';
import { firstValueFrom } from 'rxjs';
import { EnviromentsService } from 'src/modules/enviroments/enviroments.service';
import { AuthorizationService } from 'src/modules/integrations/meta/authorization/authorization.service';
import { CreateCampaignDto } from './createCampaign.dto';

@Injectable()
export class CampaignService {
  private readonly metaGraphUrl;

  constructor(
    private readonly http: HttpService,
    private readonly envService: EnviromentsService,
    private readonly authorizationService: AuthorizationService,
  ) {
    this.metaGraphUrl = this.envService.getMetaCredentials().metaGraphUrl;
  }

  /**
   * Lista campanhas de uma conta específica
   */
  private getMetaUrl(accountId?: string): string {
    const isDev = this.envService.getApiEnv().nodeEnv === 'development';

    if (isDev && accountId) {
      return `${this.metaGraphUrl}/${accountId}/adaccount_sandbox`;
    }

    return 'url esta comentada'; //`${this.metaGraphUrl}/${accountId}/campaigns`;
  }
  async getCampaignsByAccount(
    accountId: string,
    userId: string | number,
    filters?: { status?: string; objective?: string },
  ) {
    try {
      const metaToken =
        await this.authorizationService.getMetaTokenUser(userId);
      const baseUrl = `${this.metaGraphUrl}/${accountId}/campaigns`;
      const params = new URLSearchParams({
        fields:
          'id,name,status,objective,effective_status,start_time,stop_time,daily_budget,lifetime_budget',
        limit: '100',
        access_token: metaToken,
      });

      if (filters?.status)
        params.append(
          'filtering',
          `[{"field":"effective_status","operator":"IN","value":["${filters.status}"]}]`,
        );
      if (filters?.objective) params.append('objective', filters.objective);

      let url = `${baseUrl}?${params.toString()}`;

      const allCampaigns: any[] = [];

      while (url) {
        const { data } = await firstValueFrom(this.http.get(url));
        if (data?.data) allCampaigns.push(...data.data);
        url = data.paging?.next || null;
      }

      return allCampaigns;
    } catch (e) {
      return e.response?.data || e.message;
    }
  }

  async getCampaignDetail(
    campaignIds: string[],
    userId: string | number,
    dateMeta?: { since: string; until: string },
  ) {
    const metaToken = await this.authorizationService.getMetaTokenUser(userId);
    const idsParam = campaignIds.join(',');

    const fields = [
      'id',
      'name',
      'status',
      'objective',
      'effective_status',
      'account_id',
      'start_time',
      'stop_time',
      'daily_budget',
      'lifetime_budget',
      'created_time',
      'updated_time',
    ].join(',');

    let url = `${this.metaGraphUrl}?ids=${idsParam}&fields=${fields}&access_token=${metaToken}&time_range={'since': '${dateMeta?.since}','until':'${dateMeta?.until}'}`;

    const allDetails: Record<string, any> = {};

    // Loop para buscar todas as páginas
    while (url) {
      const { data } = await firstValueFrom(this.http.get(url));

      if (data) {
        // Mesclar os resultados (o data retorna um objeto com IDs como chaves)
        Object.assign(allDetails, data);
      }

      // Próxima página ou null
      url = data.paging?.next || null;
    }

    return allDetails;
  }

  async createCampaign(
    accountId: string,
    userId: number | string,
    body: CreateCampaignDto,
  ) {
    const metaToken = await this.authorizationService.getMetaTokenUser(userId);
    const baseUrl = this.getMetaUrl(accountId);

    const { data } = await firstValueFrom(
      this.http.post(`${baseUrl}?access_token=${metaToken}`, body),
    );
    return data;
  }

  async updateCampaign(
    campaignId: string,
    userId: number | string,
    updates: any,
  ) {
    const metaToken = await this.authorizationService.getMetaTokenUser(userId);
    const url = `${this.metaGraphUrl}/${campaignId}`;

    const { data } = await firstValueFrom(
      this.http.post(url, { ...updates, access_token: metaToken }),
    );
    return data;
  }

  async duplicateCampaign(campaignId: string, userId: number | string) {
    const metaToken = await this.authorizationService.getMetaTokenUser(userId);
    const url = `${this.metaGraphUrl}/${campaignId}/copies`;

    const { data } = await firstValueFrom(
      this.http.post(url, { access_token: metaToken }),
    );
    return data;
  }

  async deleteCampaign(campaignId: string, userId: number | string) {
    const metaToken = await this.authorizationService.getMetaTokenUser(userId);
    const url = `${this.metaGraphUrl}/${campaignId}?access_token=${metaToken}`;

    const { data } = await firstValueFrom(this.http.delete(url));
    return data;
  }

  async getCampaignInsights(
    campaignId: string,
    userId: string | number,
    datePreset = 'last_7d',
  ) {
    const metaToken = await this.authorizationService.getMetaTokenUser(userId);
    let url = `${this.metaGraphUrl}/${campaignId}/insights?fields=impressions,clicks,spend,reach,ctr,cpc,cpm&date_preset=${datePreset}&access_token=${metaToken}`;

    const allInsights: any[] = [];

    // Loop para buscar todas as páginas
    while (url) {
      const { data } = await firstValueFrom(this.http.get(url));

      if (data?.data) {
        allInsights.push(...data.data);
      }

      // Próxima página ou null
      url = data.paging?.next || null;
    }

    return allInsights;
  }

  async getAllCampaignsForUser(
    userId: string | number,
    filters?: { status?: string; objective?: string },
  ) {
    const metaToken = await this.authorizationService.getMetaTokenUser(userId);
    let accountsUrl = `${this.metaGraphUrl}/me/adaccounts?fields=id,name,account_status&access_token=${metaToken}`;
    try {
      const allAccountsData: any[] = [];

      // Loop para buscar todas as páginas de contas
      while (accountsUrl) {
        const { data: accountsData } = await firstValueFrom(
          this.http.get(accountsUrl),
        );

        if (accountsData?.data) {
          allAccountsData.push(...accountsData.data);
        }

        accountsUrl = accountsData.paging?.next || null;
      }
      const allCampaigns: any[] = [];

      for (const account of allAccountsData) {
        let campaignsUrl = `${this.metaGraphUrl}/${account.id}/campaigns?fields=id,name,status,objective,created_time,effective_status&access_token=${metaToken}&limit=10000`;

        const allCampaignsData: any[] = [];

        // Loop para buscar todas as páginas
        while (campaignsUrl) {
          const { data: campaignsData } = await firstValueFrom(
            this.http.get(campaignsUrl),
          );

          if (campaignsData?.data) {
            allCampaignsData.push(...campaignsData.data);
          }

          // Próxima página ou null
          campaignsUrl = campaignsData.paging?.next || null;
        }

        const filteredCampaigns = allCampaignsData;
        allCampaigns.push({ account, campaigns: filteredCampaigns });
      }
      return allCampaigns;
    } catch (e) {
      throw new Error(
        'Erro ao obter contas ou campanhas: ' + e.error ||
          e.response?.data ||
          e.message,
      );
    }
  }
}
