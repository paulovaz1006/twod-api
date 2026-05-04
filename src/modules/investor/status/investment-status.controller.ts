import { Controller, Get, Post, Body, Patch, Param, Delete, Headers } from '@nestjs/common';
import { InvestmentStatusService } from './investment-status.service';

@Controller('status-investment')
export class InvestmentStatusController {
  constructor(
    private readonly investmentStatusService: InvestmentStatusService
  ) {}
  @Get('/list')
  async findAll(@Headers('authorization') token: string) {
    return this.investmentStatusService.listStatus();
  }
}
