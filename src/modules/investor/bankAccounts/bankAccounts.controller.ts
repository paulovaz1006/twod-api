import {
  Controller,
  Get,
  Post,
  Headers,
  Req,
  UploadedFile,
  UseInterceptors,
  HttpCode,
  Param,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { BankAccountsService } from './bankAccounts.service';
import { Request } from 'express';
import { AuthService } from 'src/modules/auth/auth/auth.service';
import { WithdrawService } from '../withdraw/withdraw.service';

@Controller('investor')
export class BankAccountsController {
  constructor(
    private readonly bankAccountsService: BankAccountsService,
    private readonly authService: AuthService,
    private readonly withdrawService: WithdrawService,
  ) {}

  // @UseGuards(JwtAuthGuard)
  @Get('/bank-account')
  async getBankAccount(
    @Req() req: Request,
    @Headers('authorization') token: string,
  ) {
    // O JWT guard deve popular req.user com o id do usuário
    const { user } = await this.authService.decodeToken(token);
    return this.bankAccountsService.getBankAccountByInvestorId(Number(user.id));
  }

  @Post('/send-invoice')
  // @UseInterceptors(FileInterceptor('file'))
  @HttpCode(200)
  async uploadBankFile(@Param('idWithdraw') idWithdraw: number) {
    await this.withdrawService.patchWithdraw(idWithdraw);
    // Apenas retorna 200, pode adicionar lógica de processamento depois
    return { message: 'Arquivo recebido com sucesso' };
  }
}
