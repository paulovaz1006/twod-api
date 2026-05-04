import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  ManyToOne,
  JoinColumn,
  CreateDateColumn,
} from 'typeorm';
import { Investor } from './investor.entity';
import { InvestmentRound } from './investment-round.entity';
import { InvestmentStatus } from './investment-status.entity';

@Entity({ schema: 'investor', name: 'tb_deposit' })
export class Deposit {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ type: 'numeric', precision: 12, scale: 2 })
  value: number;

  @CreateDateColumn()
  date: Date;

  @Column({ type: 'int' })
  status_id: number;

  @Column({ name: 'monthly_return', type: 'float' })
  monthlyReturn: number;

  @Column({ type: 'int' })
  round_id: number;

  @Column({ type: 'int' })
  investor_id: number;

  // RELATIONSHIPS

  @ManyToOne(() => Investor)
  @JoinColumn({ name: 'investor_id' })
  investor: Investor;

  @ManyToOne(() => InvestmentRound)
  @JoinColumn({ name: 'round_id' })
  round: InvestmentRound;

  @ManyToOne(() => InvestmentStatus)
  @JoinColumn({ name: 'status_id' })
  status: InvestmentStatus;
}
