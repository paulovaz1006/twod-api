import { Injectable, HttpException, HttpStatus } from '@nestjs/common';
import { HttpService } from '@nestjs/axios';
import { firstValueFrom } from 'rxjs';
import { EnviromentsService } from 'src/modules/enviroments/enviroments.service';

@Injectable()
export class ReportService {
  constructor(
    private readonly http: HttpService,
    private readonly enviromentsService: EnviromentsService,
  ) {}

  async report(
    domain: string,
    payload: { startDate: string; endDate: string },
  ) {
    const url = `${this.enviromentsService.getActiveViewCredentials().activeViewUrl}/report/${this.enviromentsService.getActiveViewCredentials().activeViewNetworkCode}/${domain}?start_date=${payload.startDate}&end_date=${payload.endDate}`;

    try {
      const response = await firstValueFrom(
        this.http.get(url, {
          headers: {
            'Content-Type': 'application/json',
          },
        }),
      );

      return response.data;
    } catch (error) {
      throw new HttpException(
        {
          message: 'Erro ao chamar a API ActiveView',
          details: error?.response?.data || error.message,
        },
        error?.response?.status || HttpStatus.BAD_REQUEST,
      );
    }
  }

  async reportSessionKvp(
    domain: string,
    payload: { startDate: string; endDate: string },
  ) {
    const url = `${this.enviromentsService.getActiveViewCredentials().activeViewUrl}/report/session/kvp/${this.enviromentsService.getActiveViewCredentials().activeViewNetworkCode}/${domain}?start_date=${payload.startDate}&end_date=${payload.endDate}`;

    try {
      const response = await firstValueFrom(
        this.http.get(url, {
          headers: {
            'Content-Type': 'application/json',
          },
        }),
      );

      return response.data;
    } catch (error) {
      throw new HttpException(
        {
          message: 'Erro ao chamar a API ActiveView',
          details: error?.response?.data || error.message,
        },
        error?.response?.status || HttpStatus.BAD_REQUEST,
      );
    }
  }

  async reportGamCustom(
    domain: string,
    payload: { startDate: string; endDate: string },
    orderId?: string,
    gam?: string,
    timezone?: string,
  ) {
    const url = `${this.enviromentsService.getActiveViewCredentials().activeViewUrl}/report/gam/custom/${gam}/${domain}?start_date=${payload.startDate}&end_date=${payload.endDate}&key=id_post_wp&dimensions=LINE_ITEM_NAME,CUSTOM_CRITERIA,COUNTRY_NAME,COUNTRY_CODE&metrics=AD_EXCHANGE_LINE_ITEM_LEVEL_REVENUE,AD_EXCHANGE_LINE_ITEM_LEVEL_IMPRESSIONS,AD_EXCHANGE_LINE_ITEM_LEVEL_CTR,AD_EXCHANGE_LINE_ITEM_LEVEL_AVERAGE_ECPM&site_name&timezone=${timezone}&order_id=${orderId}`;

    try {
      const response = await firstValueFrom(
        this.http.get(url, {
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${this.enviromentsService.getActiveViewCredentials().activeViewApiKey}`,
          },
        }),
      );
      return response.data;
    } catch (error) {
      throw new HttpException(
        {
          message: 'Erro ao chamar a API ActiveView',
          details: error?.response?.data || error.message,
        },
        error?.response?.status || HttpStatus.BAD_REQUEST,
      );
    }
  }

  async reportKvp(
    domain: string,
    payload?: { startDate: string; endDate: string },
  ) {
    let formattedEndDate;
    let formattedStartDate;

    if (payload && payload.startDate && payload.endDate) {
      formattedStartDate = payload.startDate;
      formattedEndDate = payload.endDate;
    } else {
      const endDateObj = new Date();
      const startDateObj = new Date();
      startDateObj.setDate(endDateObj.getDate() - 30);

      const formatDate = (date: Date) => date.toISOString().split('T')[0];
      formattedEndDate = formatDate(endDateObj);
      formattedStartDate = formatDate(startDateObj);
    }
    const url = `${this.enviromentsService.getActiveViewCredentials().activeViewUrl}/report/kvp/${this.enviromentsService.getActiveViewCredentials().activeViewNetworkCode}?start_date=${formattedStartDate}&end_date=${formattedEndDate}&key=id_post_wp&domains=${domain}`;

    try {
      const response = await firstValueFrom(
        this.http.get(url, {
          headers: {
            'Content-Type': 'application/json',
            Authorization:
              'Bearer 667916de452b34e8eee5a55dab96900d28a141eeeb48fd92a59e0f757926711f:979533dd488edc38ee81',
          },
        }),
      );

      return response.data;
    } catch (error) {
      throw new HttpException(
        {
          message: 'Erro ao chamar a API ActiveView',
          details: error?.response?.data || error.message,
        },
        error?.response?.status || HttpStatus.BAD_REQUEST,
      );
    }
  }

  async reportByNetworkCode(
    domains: string,
    payload: { startDate: string; endDate: string },
  ) {
    const url = `${this.enviromentsService.getActiveViewCredentials().activeViewUrl}/report/${this.enviromentsService.getActiveViewCredentials().activeViewNetworkCode}?start_date=${payload.startDate}&end_date=${payload.endDate}&domains=${domains}`;

    try {
      const response = await firstValueFrom(
        this.http.get(url, {
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${this.enviromentsService.getActiveViewCredentials().activeViewApiKey}`,
          },
        }),
      );

      return response.data;
    } catch (error) {
      throw new HttpException(
        {
          message: 'Erro ao chamar a API ActiveView',
          details: error?.response?.data || error.message,
        },
        error?.response?.status || HttpStatus.BAD_REQUEST,
      );
    }
  }
}
