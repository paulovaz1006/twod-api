import { Injectable } from '@nestjs/common';
import { HttpService } from '@nestjs/axios';
import { firstValueFrom } from 'rxjs';
import { EnviromentsService } from 'src/modules/enviroments/enviroments.service';
import { MetaRepository } from '../meta.repository';

@Injectable()
export class AdsetService {
  private readonly accessToken;
  private readonly apiUrl;

  constructor(
    private readonly http: HttpService,
    private readonly enviromentsService: EnviromentsService,
    private readonly metaRepository: MetaRepository,
  ) {
    const metaConfig = this.enviromentsService.getMetaCredentials();
    this.accessToken = metaConfig.accessToken;
    this.apiUrl = metaConfig.metaGraphUrl;
  }

  /**
   * 🔹 Busca os conjuntos de anúncios (adsets) mais recentes de uma lista de campanhas
   */
  async getAdSetsCampaign(campaignIds: string[]): Promise<Record<string, any>> {
    try {
      const fields =
        'adsets.limit(10).order_by(["start_time_descending"]){id,name,status,start_time,end_time,daily_budget,lifetime_budget,targeting}';
      const encodedFields = encodeURIComponent(fields);

      const url = `${this.apiUrl}?ids=${campaignIds.join(
        ',',
      )}&access_token=${this.accessToken}&fields=${encodedFields}`;

      const { data } = await firstValueFrom(this.http.get(url));
      const adsetsMap: Record<string, any> = {};

      for (const id of campaignIds) {
        const campaignObj = data[id];
        if (!campaignObj?.adsets?.data?.length) continue;

        const adsets = campaignObj.adsets.data.map((adset) => ({
          idCampaign: id,
          idAdset: adset.id,
          name: adset.name,
          status: adset.status,
          startTime: adset.start_time ? new Date(adset.start_time) : null,
          endTime: adset.end_time ? new Date(adset.end_time) : null,
          dailyBudget: Number(adset.daily_budget || 0),
          lifetimeBudget: Number(adset.lifetime_budget || 0),
          targeting: adset.targeting || {},
        }));

        adsetsMap[id] = adsets;
      }

      return adsetsMap;
    } catch (error) {
      console.error('Erro ao buscar ad sets:', error.message);
      throw new Error('Erro ao buscar ad sets das campanhas');
    }
  }

  /**
   * 🔹 Busca detalhes de um único ad set
   */
  async getAdSetById(adsetId: string): Promise<any> {
    try {
      const fields =
        'id,name,status,start_time,end_time,campaign_id,daily_budget,lifetime_budget,targeting';
      const url = `${this.apiUrl}/${adsetId}?fields=${fields}&access_token=${this.accessToken}`;

      const { data } = await firstValueFrom(this.http.get(url));
      return data;
    } catch (error) {
      console.error('Erro ao buscar ad set:', error);
      throw new Error('Erro ao buscar ad set específico');
    }
  }

  /**
   * 🔹 Cria um novo ad set
   */
  async createAdSet(accountId: string, body: any): Promise<any> {
    try {
      const url = `${this.apiUrl}/act_${accountId}/adsets`;

      const payload = {
        name: body.name,
        campaign_id: body.campaign_id,
        daily_budget: body.daily_budget,
        start_time: body.start_time,
        end_time: body.end_time,
        billing_event: body.billing_event || 'IMPRESSIONS',
        optimization_goal: body.optimization_goal || 'REACH',
        bid_amount: body.bid_amount,
        status: body.status || 'PAUSED',
        targeting: body.targeting,
        access_token: this.accessToken,
      };

      const { data } = await firstValueFrom(this.http.post(url, payload));
      return data;
    } catch (error) {
      console.error('Erro ao criar ad set:', error.response?.data || error);
      throw new Error('Erro ao criar ad set');
    }
  }

  /**
   * 🔹 Atualiza um ad set existente
   */
  async updateAdSet(adsetId: string, updates: any): Promise<any> {
    try {
      const url = `${this.apiUrl}/${adsetId}`;

      const payload = {
        ...updates,
        access_token:
          'EAAPqFc5sPGkBPH7OWbH674ApoarR4yKpoLQpbK48lTBPHBiErz2nRxe8rLlZCQWsQtZAydoiyPJkmWdcoPyWe6nqmzHtRh1cONxngNsoUWQRWZCV9arTIXbCGAOb3pQEDDM4Qn77pANbcTpu663z6nU0qP52oxvzLytEUTafi9tbBSZC1aeokgQuWgE0JEZBAZBnZBoZBTXEKaJvMwtDRntj4Ham',
      };

      const { data } = await firstValueFrom(this.http.post(url, payload));
      return data;
    } catch (error) {
      console.error('Erro ao atualizar ad set:', error.response?.data || error);
      throw new Error('Erro ao atualizar ad set');
    }
  }

  /**
   * 🔹 Duplica um ad set existente
   */
  async duplicateAdSet(adsetId: string): Promise<any> {
    try {
      const url = `${this.apiUrl}/${adsetId}/copies`;
      const payload = {
        access_token: this.accessToken,
        rename_options: { rename_strategy: 'DEEP_COPY_WITH_NEW_NAMES' },
      };

      const { data } = await firstValueFrom(this.http.post(url, payload));
      return data;
    } catch (error) {
      console.error('Erro ao duplicar ad set:', error.response?.data || error);
      throw new Error('Erro ao duplicar ad set');
    }
  }

  /**
   * 🔹 Deleta um ad set
   */
  async deleteAdSet(adsetId: string): Promise<any> {
    try {
      const url = `${this.apiUrl}/${adsetId}?access_token=${this.accessToken}`;
      const { data } = await firstValueFrom(this.http.delete(url));
      return data;
    } catch (error) {
      console.error('Erro ao deletar ad set:', error.response?.data || error);
      throw new Error('Erro ao deletar ad set');
    }
  }
}
