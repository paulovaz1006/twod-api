import { Injectable } from '@nestjs/common';
import { CreateInvestorDto } from '../dto/create-investor.dto';
import { UpdateInvestorDto } from '../dto/update-investor.dto';
import { InvestorRepository } from './investor.repository';
import { InvestorRoundRepository } from '../rounds/investment-round.repository';
import { DepositRepository } from './../deposit/deposit.repository';
import { TokenService } from '../../auth/jwt/token.service';
import { CompanyRepository } from '../company/company.repository';
import { Investor } from 'src/entities/investor.entity';
import { Deposit } from 'src/entities/deposit.entity';
import { InvestmentCompany } from 'src/entities/investment-company.entity';

@Injectable()
export class InvestorService {
  constructor(
    private readonly investorRepository: InvestorRepository,
    private readonly depositRepository: DepositRepository,
    private readonly companyRepository: CompanyRepository,
    private readonly tokenService: TokenService,
  ) {}
  async create(createInvestorDto: CreateInvestorDto) {
    return await this.investorRepository.manager.connection.transaction(
      async (manager) => {
        try {
          const hashedPassword = await this.tokenService.hashPassword(
            createInvestorDto['password'],
          );

          const clearCpfCnpj = createInvestorDto.cpfCnpj.replace(/\D/g, '');

          const payloadInvest: any = {
            cpf: clearCpfCnpj.length === 11 ? clearCpfCnpj : null,
            name: createInvestorDto.name,
            is_active: true,
            email: createInvestorDto.email,
            password: hashedPassword,
          };

          /** ------------------------------
           * 1) Salva INVESTOR pela transação
           * --------------------------------
           */
          const investor = await manager
            .getRepository(Investor)
            .save(payloadInvest);

          /** ------------------------------
           * 2) Salva DEPOSIT usando o id
           * --------------------------------
           */
          const payloadDeposit: any = {
            monthlyReturn: parseFloat(
              createInvestorDto.monthlyReturn.replace('%', ''),
            ).toFixed(2),
            date: new Date(),
            value: createInvestorDto.initialAmount,
            round_id: investor.roundId || 1,
            status_id: investor.statusId || 1,
            investor_id: investor.id,
          };

          await manager.getRepository(Deposit).save(payloadDeposit);

          /** ------------------------------
           * 3) Salva COMPANY se for PJ
           * --------------------------------
           */
          if (clearCpfCnpj.length === 14) {
            const payloadCompany = {
              name: createInvestorDto.company,
              cnpj: clearCpfCnpj,
              investor_id: investor.id,
            };

            await manager.getRepository(InvestmentCompany).save(payloadCompany);
          }

          return {
            message: 'Investor created successfully',
            investor,
          };
        } catch (err) {
          console.error('Transaction failed:', err);
          throw err;
        }
      },
    );
  }

  async listInvestors() {
    const response = await this.investorRepository.findInvestors();
    const result = response.map((item) => item.user[0]);

    return result;
  }

  async findOne(id: any) {
    const response = await this.investorRepository.findProfileInvestor(id);
    return response;
  }

  update(id: number, updateInvestorDto: UpdateInvestorDto) {
    return `This action updates a #${id} investor`;
  }

  remove(id: number) {
    return `This action removes a #${id} investor`;
  }
}
