import {
  Body,
  Controller,
  Get,
  Headers,
  Param,
  Patch,
  Post,
} from '@nestjs/common';
import { WithdrawService } from './withdraw.service';
import { AuthService } from 'src/modules/auth/auth/auth.service';

@Controller('investor')
export class WithdrawController {
  constructor(
    private readonly withdrawService: WithdrawService,
    private readonly authService: AuthService,
  ) {}

  @Get('/withdrawals')
  async getDepositsByInvestor(@Headers('authorization') token: string) {
    const { user } = await this.authService.decodeToken(token);
    return this.withdrawService.getWithdrawsByInvestorId(Number(user.id));
  }

  @Post('/withdraw')
  async create(@Headers('authorization') token: string, @Body() payload) {
    const { user } = await this.authService.decodeToken(token);
    return this.withdrawService.create(Number(user.id), payload);
  }

  @Get('/withdrawals/stats')
  async getWithdrawalsStats() {
    return this.withdrawService.getWithdrawalsStats();
  }

  @Get('/withdrawals/list')
  async getWithdrawalsListDefault() {
    return this.withdrawService.getWithdrawalsList();
  }

  @Get('/withdrawals/list/:idInvestor')
  async getWithdrawalsList(
    @Headers('authorization') token: string,
    @Param('idInvestor') idInvestor: number,
  ) {
    return this.withdrawService.getWithdrawalsList(Number(idInvestor));
  }

  @Get('/total-round-withdraw/:idRound')
  async getTotalRoundWithdraw(
    @Headers('authorization') token: string,
    @Param('idRound') idRound: number,
  ) {
    const { user } = await this.authService.decodeToken(token);
    return this.withdrawService.getTotalRoundWithdraw(Number(user.id), idRound);
  }

  @Patch('/withdrawals/updated/:idWithdraw')
  async patchWithdraw(@Param('idWithdraw') idWithdraw: number) {
    return this.withdrawService.patchWithdraw(idWithdraw);
  }
}
