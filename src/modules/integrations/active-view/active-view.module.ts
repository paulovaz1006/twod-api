import { Module } from '@nestjs/common';
import { PriceController } from './price/price.controller';
import { PriceService } from './price/price.service';
import { ReportService } from './report/report.service';
import { ReportController } from './report/report.controller';
import { RedirectService } from './redirect/redirect.service';
import { RedirectController } from './redirect/redirect.controller';
import { EnviromentsModule } from 'src/modules/enviroments/enviroments.module';
import { AuthModule } from 'src/modules/auth/auth.module';
import { HttpModule } from '@nestjs/axios';

@Module({
  imports: [HttpModule, EnviromentsModule, AuthModule],
  controllers: [PriceController, ReportController, RedirectController],
  exports: [PriceService, ReportService, RedirectService],
  providers: [PriceService, ReportService, RedirectService]
})
export class ActiveViewModule {}
