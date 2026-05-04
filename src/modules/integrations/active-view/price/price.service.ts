import { Injectable, HttpException, HttpStatus } from '@nestjs/common';
import { HttpService } from '@nestjs/axios';
import { firstValueFrom } from 'rxjs';
import { EnviromentsService } from 'src/modules/enviroments/enviroments.service';

@Injectable()
export class PriceService {
  constructor(
    private readonly http: HttpService,
    private readonly enviromentsService: EnviromentsService,
  ) {}

  async upsert(domain: string, payload: any): Promise<any> {
    const url = `${this.enviromentsService.getActiveViewCredentials().activeViewUrl}/upsert/${this.enviromentsService.getActiveViewCredentials().activeViewNetworkCode}/${domain}`;

    try {
      const response = await firstValueFrom(
        this.http.post(url, payload, {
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
}
