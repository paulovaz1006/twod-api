import { Injectable } from '@nestjs/common';
import { InvestmentRound } from 'src/entities/investment-round.entity';
import { Investor } from 'src/entities/investor.entity';
import { DataSource, Repository } from 'typeorm';

@Injectable()
export class InvestorRoundRepository  extends Repository<InvestmentRound> {
  constructor(private dataSource: DataSource) {
      super(InvestmentRound, dataSource.createEntityManager());
    }
}
