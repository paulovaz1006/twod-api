import { Controller, Get, Post, Body, Patch, Param, Delete, Headers } from '@nestjs/common';

import { CreateInvestorDto } from '../dto/create-investor.dto';
import { UpdateInvestorDto } from '../dto/update-investor.dto';
import { AuthService } from 'src/modules/auth/auth/auth.service';
import { InvestmentRoundService } from './investment-round.service';

@Controller('rounds')
export class InvestmentRoundController {
  constructor(
    private readonly investmentRoundService: InvestmentRoundService,
    private readonly authService: AuthService
  ) {}
  @Get('/list')
  async findAll(@Headers('authorization') token: string) {
    return this.investmentRoundService.listStatus();
  }
}
