import { Injectable } from '@nestjs/common';
import { Company } from 'src/entities/company.entity';
import { Deposit } from 'src/entities/deposit.entity';
import { InvestmentCompany } from 'src/entities/investment-company.entity';
import { Investor } from 'src/entities/investor.entity';
import { DataSource, Repository } from 'typeorm';

@Injectable()
export class CompanyRepository  extends Repository<InvestmentCompany> {
  constructor(private dataSource: DataSource) {
      super(InvestmentCompany, dataSource.createEntityManager());
    }
}
