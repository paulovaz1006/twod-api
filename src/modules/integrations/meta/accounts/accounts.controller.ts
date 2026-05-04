import { Controller, Get, Headers, Param, Query, Res, UseGuards } from '@nestjs/common';

import { Response } from 'express';
import { TokenService } from '../../../auth/jwt/token.service';
import { JwtAuthGuard } from '../../../auth/jwt/jwt-auth.guards';
import { AccountsService } from './accounts.service';
import { EnviromentsService } from 'src/modules/enviroments/enviroments.service';
import { AuthService } from 'src/modules/auth/auth/auth.service';

@Controller('meta')
@UseGuards(JwtAuthGuard)
export class AccountsController {
  constructor(
    private readonly accountsService: AccountsService,
    private readonly authService: AuthService,
  ) {}

  @Get('accounts')
  async userAccount(@Headers('authorization') token: string) {
    const { user } = await this.authService.decodeToken(token);
    const listAccounts = this.accountsService.getUserAdAccounts(user.id);
    return listAccounts;
  }

  @Get('account/:accountId')
  async account(@Param('accountId') accountId: string, @Headers('authorization') token: string) {
    const { user } = await this.authService.decodeToken(token);
    const listAccounts = this.accountsService.getAccount(accountId, Number(user.id));
    return listAccounts;
  }
}
