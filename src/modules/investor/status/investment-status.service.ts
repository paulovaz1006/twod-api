import { Injectable } from '@nestjs/common';
import { InvestorStatusRepository } from './investment-status.repository';

@Injectable()
export class InvestmentStatusService {
  constructor(
    private readonly investorStatusRepository: InvestorStatusRepository,
  ) {}
  async listStatus() {
    return await this.investorStatusRepository.find({
      where: {
        type: 'deposit',
      },
    });
  }
}
