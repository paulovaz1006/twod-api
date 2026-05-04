import { Injectable } from '@nestjs/common';
import axios from 'axios';
import { EnviromentsService } from 'src/modules/enviroments/enviroments.service';

type IFetchParams = {
  url: string;
  method: string;
  data?: any;
  extraParams: Record<string, any> | {},
  extraHeaders: Record<string, string> | {}
}

@Injectable()
export class FetchApi {
  private readonly accessToken: string | undefined;

  constructor(private readonly enviromentsService: EnviromentsService) {
    this.accessToken = this.enviromentsService.getMetaCredentials().accessToken;
  }

  async request(paramsFetch: IFetchParams) {
    const {
      url,
      method,
      data,
      extraParams,
      extraHeaders
    }: IFetchParams = paramsFetch;

    const config = {
      url,
      method,
      headers: {
        'Content-Type': 'application/json',
        ...extraHeaders,
      },
      params: {
        access_token: this.accessToken,
        ...extraParams,
      },
      data,
    };

    try {
      const response = await axios(config);
      return response.data;
    } catch (e: any) {
      console.error(e.response?.data || e.message);
      throw e;
    }
  }
}