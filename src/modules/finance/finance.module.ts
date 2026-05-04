import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { FinanceController } from './finance.controller';
import { FinanceService } from './finance.service';
import { FinanceCompany } from 'src/entities/finance-company.entity';
import { TbExpense } from 'src/entities/expense.entity';
import { TbExpenseType } from 'src/entities/expense_type.entity';
import { CompanyRoi } from 'src/entities/company-roi.entity';
import { User } from 'src/entities/user.entity';
import { InfoUser } from 'src/entities/info-user.entity';
import { ReportCampaignMetric } from 'src/entities/report-campaign-metric.entity';

import { AuthModule } from '../auth/auth.module';
import { TbFinanceManagerDailyClosing } from 'src/entities/finance-manager-daily-closing.entity';

@Module({
  imports: [
    TypeOrmModule.forFeature([
      FinanceCompany,
      TbExpense,
      TbExpenseType,
      CompanyRoi,
      User,
      InfoUser,
      ReportCampaignMetric,
      TbFinanceManagerDailyClosing,
    ]),
    AuthModule,
  ],
  controllers: [FinanceController],
  providers: [FinanceService],
  exports: [FinanceService],
})
export class FinanceModule {}
