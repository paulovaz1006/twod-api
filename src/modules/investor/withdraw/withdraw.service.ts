import { Injectable } from '@nestjs/common';
import { WithdrawRepository } from './withdraw.repository';
import { BankAccountsService } from '../bankAccounts/bankAccounts.service';

@Injectable()
export class WithdrawService {
  constructor(
    private readonly withdrawRepository: WithdrawRepository,
    private readonly bankAccountsService: BankAccountsService,
  ) {}

  async create(investorId: number, payload) {
    const payloadWithdraw = {
      status_id: 4,
      investor_id: investorId,
      date: new Date(),
      round_id: payload.round_id,
      value: payload.value,
    };

    const payloadBank = {
      bank: payload.bank,
      agency: payload.agency,
      account: payload.account,
      pix: payload.pix,
      investor_id: investorId,
    };

    const resultWithdraw = await this.withdrawRepository.save(payloadWithdraw);

    const resultBank =
      await this.bankAccountsService.createBankAccount(payloadBank);

    return { withdraw: resultWithdraw, bank: resultBank };
  }
  async getWithdrawsByInvestorId(investorId: number) {
    return this.withdrawRepository.find({
      where: { investor_id: investorId },
      order: { date: 'DESC' },
      relations: ['status', 'round'],
    });
  }

  async getWithdrawalsStats() {
    return this.withdrawRepository.getWithdrawalsStats();
  }

  async getWithdrawalsList(idInvestor?: number) {
    return this.withdrawRepository.getWithdrawalsList(idInvestor);
  }

  async patchWithdraw(idWithdraw: number) {
    const findWithdraws = await this.withdrawRepository.find({
      where: { id: idWithdraw },
    });

    let newStatus;
    if (findWithdraws[0]['status_id'] === 4) {
      newStatus = 5;
    }
    if (findWithdraws[0].status_id === 5) {
      newStatus = 3;
    }

    const payload = {
      ...findWithdraws[0],
      status_id: newStatus,
    };

    this.withdrawRepository.save(payload);
  }

  async getTotalRoundWithdraw(idInvestor: string | number, idRound: number) {
    const result = await this.withdrawRepository.totalRoundWithdraw(
      Number(idInvestor),
      idRound,
    );
    return {
      value: Number(result?.valor_disponivel),
      total_investor: Number(result?.total),
      total_withdraw: Number(result?.retirada),
    };
  }
}
