import { Injectable } from '@nestjs/common';
import { DepositRepository } from './deposit.repository';
import { CreateDepositDto } from './dto/create-deposit.dto';

@Injectable()
export class DepositService {
  constructor(private readonly depositRepository: DepositRepository) {}

  async getDepositsByInvestorId(investorId: number) {
    return this.depositRepository.find({
      where: { investor_id: investorId },
      order: { date: 'DESC' },
      relations: ['status', 'round'],
    });
  }

  async createDeposit(createDepositDto: CreateDepositDto) {
    const payload = {
      ...createDepositDto,
      date: new Date(),
    };

    return this.depositRepository.save(payload);
  }
}
