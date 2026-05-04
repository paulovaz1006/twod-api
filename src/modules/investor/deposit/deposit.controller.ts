import { Controller, Get, Headers, Post, Body } from '@nestjs/common';
import { DepositService } from './deposit.service';
import { AuthService } from 'src/modules/auth/auth/auth.service';
import { CreateDepositDto } from './dto/create-deposit.dto';

@Controller('investor')
export class DepositController {
  constructor(
    private readonly depositService: DepositService,
    private readonly authService: AuthService,
  ) {}

  @Get('/deposits')
  async getDepositsByInvestor(@Headers('authorization') token: string) {
    const { user } = await this.authService.decodeToken(token);
    return this.depositService.getDepositsByInvestorId(Number(user.id));
  }

  @Post('/add-deposit')
  async createDeposit(
    @Headers('authorization') token: string,
    @Body() createDepositDto: CreateDepositDto,
  ) {
    return this.depositService.createDeposit(createDepositDto);
  }
}
