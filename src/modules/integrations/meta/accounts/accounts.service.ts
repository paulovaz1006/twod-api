import { Injectable } from '@nestjs/common';
import { HttpService } from '@nestjs/axios';
import { firstValueFrom } from 'rxjs';
import { EnviromentsService } from 'src/modules/enviroments/enviroments.service';
import { MetaRepository } from '../meta.repository';
import * as jwt from 'jsonwebtoken';
import { AuthorizationService } from '../authorization/authorization.service';
import { AuthService } from 'src/modules/auth/auth/auth.service';

@Injectable()
export class AccountsService {
  private readonly metaGraphUrl;
  private readonly statusMap = {
    1: 'Active',
    2: 'Disabled',
    3: 'Unsettled',
    7: 'Pending Review',
    8: 'Inactive',
    9: 'Pending Closure',
    100: 'Closed',
    201: 'Pending Settlement',
  };

  constructor(
    private readonly http: HttpService,
    private readonly authorizationService: AuthorizationService,
    private readonly enviromentService: EnviromentsService,
  ) {
    this.metaGraphUrl =
      this.enviromentService.getMetaCredentials().metaGraphUrl;
  }

  async getUserAdAccounts(userId): Promise<any[]> {
    const metaToken = await this.authorizationService.getMetaTokenUser(userId);
    const baseUrl = `${this.metaGraphUrl}/me/adaccounts`;
    let url = `${baseUrl}?limit=100&access_token=${metaToken}&fields=id,account_id,name,account_status,balance,currency,timezone_name`;
    const allAccounts: any[] = [];

    try {
      while (url) {
        const { data } = await firstValueFrom(this.http.get(url));

        if (data.data && Array.isArray(data.data)) {
          for (let j = 0; j < data.data.length; j++) {
            const curr = data.data[j];
            curr['status'] = this.statusMap[curr.account_status] || 'unknown';
            allAccounts.push(curr);
          }
        }

        url = data.paging?.next || null;
      }

      return allAccounts;
    } catch (error) {
      throw error;
    }
  }

  async getAccount(accountId: string, userId: number): Promise<any> {
    const metaToken = await this.authorizationService.getMetaTokenUser(userId);
    const url = `${this.metaGraphUrl}/${accountId}?fields=id,account_id,name,account_status,balance,currency,timezone_name&access_token=${metaToken}`;

    try {
      const { data } = await firstValueFrom(this.http.get(url));
      data['status'] = this.statusMap[data.account_status] || 'unknown';

      return data;
    } catch (error) {
      throw error;
    }
  }
}
