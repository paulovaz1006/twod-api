import { forwardRef, Module } from '@nestjs/common';
import { InvestorService } from './investor/investor.service';
import { InvestorController } from './investor/investor.controller';
import { InvestorRepository } from './investor/investor.repository';
import { DepositRepository } from './deposit/deposit.repository';
import { InvestorRoundRepository } from './rounds/investment-round.repository';
import { AuthModule } from '../auth/auth.module';
import { CompanyRepository } from './company/company.repository';
import { InvestmentRoundService } from './rounds/investment-round.service';
import { InvestmentRoundController } from './rounds/investment-round.controller';
import { InvestmentStatusController } from './status/investment-status.controller';
import { InvestmentStatusService } from './status/investment-status.service';
import { InvestorStatusRepository } from './status/investment-status.repository';
import { MainPainelService } from './mainPainel/main-painel.service';
import { MainPainelController } from './mainPainel/main-painel.controller';
import { MainPainelRepository } from './mainPainel/main-painel.repository';
import { WithdrawRepository } from './withdraw/withdraw.repository';
import { DepositController } from './deposit/deposit.controller';
import { DepositService } from './deposit/deposit.service';
import { WithdrawController } from './withdraw/withdraw.controller';
import { WithdrawService } from './withdraw/withdraw.service';
import { ExtractController } from './extract/extract.controller';
import { ExtractService } from './extract/extract.service';
import { ExtractRepository } from './extract/extract.repository';

import { BankAccount } from 'src/entities/bank-account.entity';
import { TypeOrmModule } from '@nestjs/typeorm';
import { BankAccountsService } from './bankAccounts/bankAccounts.service';
import { BankAccountsRepository } from './bankAccounts/bankAccounts.repository';
import { BankAccountsController } from './bankAccounts/bankAccounts.controller';

@Module({
  imports: [
    forwardRef(() => AuthModule),
    TypeOrmModule.forFeature([BankAccount]),
  ],
  controllers: [
    InvestorController,
    InvestmentRoundController,
    InvestmentStatusController,
    MainPainelController,
    DepositController,
    WithdrawController,
    ExtractController,
    BankAccountsController,
  ],
  providers: [
    InvestorService,
    InvestmentRoundService,
    InvestorRepository,
    DepositRepository,
    InvestorRoundRepository,
    CompanyRepository,
    InvestmentStatusService,
    InvestorStatusRepository,
    MainPainelService,
    MainPainelRepository,
    WithdrawRepository,
    DepositService,
    WithdrawService,
    ExtractService,
    ExtractRepository,
    BankAccountsService,
    BankAccountsRepository,
  ],
  exports: [InvestorRepository],
})
export class InvestorModule {}
