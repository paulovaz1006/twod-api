import { Injectable } from '@nestjs/common';
import { HttpService } from '@nestjs/axios';
import { firstValueFrom } from 'rxjs';
import { EnviromentsService } from 'src/modules/enviroments/enviroments.service';
import { MetaRepository } from '../meta.repository';
import { AuthorizationService } from '../authorization/authorization.service';

@Injectable()
export class AdsService {
  private readonly accessToken: string | undefined;
  private readonly apiUrl: string | undefined;

  constructor(
    private readonly http: HttpService,
    private readonly enviromentsService: EnviromentsService,
    private readonly metaRepository: MetaRepository,
    private readonly authorizationService: AuthorizationService,
  ) {
    const metaConfig = this.enviromentsService.getMetaCredentials();
    this.accessToken = metaConfig.accessToken;
    this.apiUrl = metaConfig.metaGraphUrl;
  }

  /**
   * 🔹 Busca o primeiro anúncio (ad) de cada campanha
   */
  async getAdsCampaign(
    campaignIds: string[],
    userId?: string | number,
    dateMeta?: { since: string; until: string },
  ): Promise<Record<string, any>> {
    try {
      const accessToken =
        await this.authorizationService.getMetaTokenUser(userId);
      // const fields =
      //   'ads.limit(1){id,name,status,adset_id,created_time,updated_time}';
      const fields =
        'ads.limit(1){id,name,status,adset_id,created_time,updated_time,creative{effective_object_story_id,id,object_story_spec{link_data{link}}}}';

      let url = `${this.apiUrl}?ids=${campaignIds.join(',')}&access_token=${accessToken}&fields=${fields}&time_range={'since':'${dateMeta?.since}','until':'${dateMeta?.until}'}`;

      const adsMap: Record<string, any> = {};

      // Loop para buscar todas as páginas
      while (url) {
        const { data } = await firstValueFrom(this.http.get(url));

        for (const id of campaignIds) {
          if (data[id]?.ads?.data?.length && !adsMap[id]) {
            const firstAd = data[id].ads.data[0];
            adsMap[id] = {
              idCampaign: id,
              idAds: firstAd.id,
              name: firstAd.name,
              idAdset: firstAd.adset_id,
              status: firstAd.status,
              createdAt: firstAd.created_time,
              updatedAt: firstAd.updated_time,
              creative: { ...firstAd.creative },
            };
          }
        }

        // Próxima página ou null
        url = data.paging?.next || null;
      }

      return adsMap;
    } catch (error) {
      console.error(
        'Erro ao buscar anúncios ads:',
        error.response?.data || error.message,
      );
      throw new Error('Erro ao buscar anúncios da API Meta');
    }
  }

  /**
   * 🔹 Busca um anúncio específico pelo ID
   */
  async getAdById(adId: string): Promise<any> {
    try {
      const fields =
        'id,name,status,adset_id,campaign_id,created_time,updated_time';
      const url = `${this.apiUrl}/${adId}?fields=${fields}&access_token=${this.accessToken}`;

      const { data } = await firstValueFrom(this.http.get(url));
      return data;
    } catch (error) {
      console.error('Erro ao buscar anúncio:', error);
      throw new Error(`Erro ao buscar anúncio ${adId}`);
    }
  }

  // async getStoryLink(
  //   effectiveObjectStoryId: string,
  //   userId?: string | number,
  // ): Promise<string | undefined> {
  //   try {
  //     const accessToken =
  //       await this.authorizationService.getMetaTokenUser(userId);
  //     const fields = 'attachments{url,subattachments},permalink_url';
  //     const url = `${this.apiUrl}/${effectiveObjectStoryId}?fields=${fields}&access_token=${accessToken}`;

  //     const { data } = await firstValueFrom(this.http.get(url));
  //     return this.extractStoryLink(data);
  //   } catch (error) {
  //     console.error(
  //       'Erro ao buscar post do story:',
  //       error.response?.data || error.message,
  //     );
  //     return undefined;
  //   }
  // }

  async getStoryLink(
    effectiveObjectStoryId: string,
    userId?: string | number,
  ): Promise<string | undefined> {
    try {
      const accessToken =
        await this.authorizationService.getMetaTokenUser(userId);

      const fields = encodeURIComponent(
        'attachments{url,subattachments},permalink_url',
      );

      const url = `${this.apiUrl}/${effectiveObjectStoryId}?fields=${fields}&access_token=${accessToken}`;

      const { data } = await firstValueFrom(this.http.get(url));

      return this.extractStoryLink(data);
    } catch (error) {
      // console.error(
      //   'Erro ao buscar link do post:',
      //   error.response?.data || error.message,
      // );
      return undefined;
    }
  }

  private extractStoryLink(data: any): string | undefined {
    const attachments = data?.attachments?.data;
    if (attachments?.length) {
      const first = attachments[0];
      if (first?.url) return first.url;

      const subattachments = first?.subattachments?.data;
      if (subattachments?.length && subattachments[0]?.url) {
        return subattachments[0].url;
      }
    }

    return undefined;
  }

  /**
   * 🔹 Cria um novo anúncio (Ad)
   */
  async createAd(accountId: string, body: any): Promise<any> {
    try {
      const url = `${this.apiUrl}/act_${accountId}/ads`;
      const payload = {
        name: body.name,
        adset_id: body.adset_id,
        creative: body.creative, // deve conter { creative_id: string } ou creative specs
        status: body.status || 'PAUSED',
        access_token: this.accessToken,
      };

      const { data } = await firstValueFrom(this.http.post(url, payload));
      return data;
    } catch (error) {
      console.error('Erro ao criar anúncio:', error.response?.data || error);
      throw new Error('Erro ao criar anúncio na API Meta');
    }
  }

  /**
   * 🔹 Atualiza um anúncio existente
   */
  async updateAd(adId: string, updates: any): Promise<any> {
    try {
      const url = `${this.apiUrl}/${adId}`;
      const payload = {
        ...updates,
        access_token: this.accessToken,
      };

      const { data } = await firstValueFrom(this.http.post(url, payload));
      return data;
    } catch (error) {
      console.error(
        'Erro ao atualizar anúncio:',
        error.response?.data || error,
      );
      throw new Error(`Erro ao atualizar anúncio ${adId}`);
    }
  }

  /**
   * 🔹 Duplica um anúncio existente
   */
  async duplicateAd(adId: string): Promise<any> {
    try {
      const url = `${this.apiUrl}/${adId}/copies`;
      const payload = {
        access_token: this.accessToken,
      };

      const { data } = await firstValueFrom(this.http.post(url, payload));
      return data;
    } catch (error) {
      console.error('Erro ao duplicar anúncio:', error.response?.data || error);
      throw new Error(`Erro ao duplicar anúncio ${adId}`);
    }
  }

  /**
   * 🔹 Deleta um anúncio
   */
  async deleteAd(adId: string): Promise<any> {
    try {
      const url = `${this.apiUrl}/${adId}?access_token=${this.accessToken}`;
      const { data } = await firstValueFrom(this.http.delete(url));
      return data;
    } catch (error) {
      console.error('Erro ao deletar anúncio:', error.response?.data || error);
      throw new Error(`Erro ao deletar anúncio ${adId}`);
    }
  }
}
