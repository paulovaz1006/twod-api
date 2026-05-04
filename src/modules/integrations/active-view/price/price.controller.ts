import { Body, Controller, Post, Query } from '@nestjs/common';
import { PriceService } from './price.service';

@Controller('active-view')
export class PriceController {
  constructor(
    private readonly priceService: PriceService,
  ) {}

  @Post('price/:domain')
  create(
    @Query('domain') domain: string,
    @Body() body: any
  ) {
    this.priceService.upsert(domain, body);
  }
}
