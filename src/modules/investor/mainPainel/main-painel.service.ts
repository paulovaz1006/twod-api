import { Injectable } from '@nestjs/common';
import { DepositRepository } from '../deposit/deposit.repository';
import { WithdrawRepository } from '../withdraw/withdraw.repository';
import { MainPainelRepository } from './main-painel.repository';

@Injectable()
export class MainPainelService {
  constructor(
    private readonly depositRepository: DepositRepository,
    private readonly withdrawRepository: WithdrawRepository,
    private readonly mainPainelRepository: MainPainelRepository,
  ) {} // private readonly investorStatusRepository: InvestorStatusRepository,
  async listMainInfos(id: number | string) {
    const totalInvestment = await this.depositRepository.getTotalByInvestorId(
      Number(id),
    );
    const profitTotal = await this.depositRepository.profitTotal(Number(id));
    const resultMonth = (
      await this.depositRepository.getMonthlyStatsByInvestorId(Number(id))
    ).resultado_total;
    const profitabilityPercentMonth =
      await this.depositRepository.profitabilityPercentMonth(Number(id));
    const profitabilityPercentTotal =
      await this.depositRepository.profitabilityPercentTotal(Number(id));
    const profitRound = await this.depositRepository.profitTotalByRound(
      Number(id),
    );
    const totalWithdrawAvailable =
      await this.withdrawRepository.totalWithdrawAvailable(Number(id));
    const totalWithdraw = await this.withdrawRepository.totalWithdraw(
      Number(id),
    );

    return {
      totalInvestment,
      profitabilityPercentMonth,
      profitabilityPercentTotal,
      profitRound,
      profitTotal,
      totalWithdrawAvailable,
      totalWithdraw,
      resultMonth,
    };
  }

  async getMonthlyReport(investorId: number | string) {
    return this.mainPainelRepository.getMonthlyReport(investorId);
  }

  async getPatrimonyEvolution(investorId: number | string) {
    return this.mainPainelRepository.getPatrimonyEvolution(investorId);
  }

  async getProfiabilityMonthly(investorId: number | string) {
    return await this.mainPainelRepository.getProfiabilityMonthly(investorId);
  }

  async getAccumulatedAssets(investorId: number | string) {
    return await this.mainPainelRepository.getAccumulatedAssets(investorId);
  }
}
