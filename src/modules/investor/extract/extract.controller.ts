import { Controller, Get, Param } from '@nestjs/common';
import { ExtractService } from './extract.service';

@Controller('investor')
export class ExtractController {
  constructor(private readonly extractService: ExtractService) {}

  @Get('/extract/:investorId')
  async getExtract(@Param('investorId') investorId: number) {
    return this.extractService.getExtract(investorId);
  }
}
