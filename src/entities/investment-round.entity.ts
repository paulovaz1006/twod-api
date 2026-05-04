import { Entity, PrimaryGeneratedColumn, Column } from 'typeorm';

@Entity({ schema: 'investor', name: 'tb_investment_round' })
export class InvestmentRound {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ type: 'text' })
  round: string;
}
