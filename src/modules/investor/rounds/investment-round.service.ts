import { Injectable } from '@nestjs/common';
import { CreateInvestorDto } from '../dto/create-investor.dto';
import { UpdateInvestorDto } from '../dto/update-investor.dto';
import { InvestorRepository } from '../investor/investor.repository';
import { InvestorRoundRepository } from './investment-round.repository';
import { DepositRepository } from '../deposit/deposit.repository';
import { TokenService } from '../../auth/jwt/token.service';
import { CompanyRepository } from '../company/company.repository';
import { Investor } from 'src/entities/investor.entity';
import { Deposit } from 'src/entities/deposit.entity';
import { InvestmentCompany } from 'src/entities/investment-company.entity';

@Injectable()
export class InvestmentRoundService {
  constructor(
    private readonly investorRoundRepository: InvestorRoundRepository,
  ) {}
  async listStatus() {
    return await this.investorRoundRepository.find();
  }
}
