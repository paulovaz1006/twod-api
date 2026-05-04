import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { BankAccount } from '../../../entities/bank-account.entity';

@Injectable()
export class BankAccountsService {
  constructor(
    @InjectRepository(BankAccount)
    private readonly bankAccountRepository: Repository<BankAccount>,
  ) {}

  async createBankAccount(data: Partial<BankAccount>) {
    if (!data.investor_id) {
      throw new Error('investor_id é obrigatório');
    }
    const existing = await this.bankAccountRepository.findOne({
      where: { investor_id: data.investor_id },
    });
    if (existing) {
      await this.bankAccountRepository.update(
        { investor_id: data.investor_id },
        data,
      );
      return this.bankAccountRepository.findOne({
        where: { investor_id: data.investor_id },
      });
    } else {
      return this.bankAccountRepository.save(data);
    }
  }

  async getBankAccountByInvestorId(investorId: number) {
    const bankAccount = await this.bankAccountRepository.findOne({
      where: { investor_id: investorId },
    });
    return bankAccount || null;
  }
}
