import { Injectable } from '@nestjs/common';
import { InvestmentStatus } from 'src/entities/investment-status.entity';
import { DataSource, Repository } from 'typeorm';

@Injectable()
export class InvestorStatusRepository  extends Repository<InvestmentStatus> {
  constructor(private dataSource: DataSource) {
      super(InvestmentStatus, dataSource.createEntityManager());
    }
}
