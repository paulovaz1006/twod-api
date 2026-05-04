import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  ManyToOne,
  JoinColumn,
  CreateDateColumn,
  UpdateDateColumn,
} from 'typeorm';
import { Investor } from './investor.entity';
import { InvestmentRound } from './investment-round.entity';
import { InvestmentStatus } from './investment-status.entity';

@Entity({ schema: 'investor', name: 'tb_withdraw' })
export class Withdraw {
  @PrimaryGeneratedColumn()
  id: number; // serial

  @Column({ type: 'numeric', precision: 12, scale: 2 })
  value: number;

  @Column({ type: 'date' })
  date: Date;

  @Column({ type: 'int' })
  status_id: number;

  @Column({ type: 'int' })
  round_id: number;

  @Column({ type: 'int' })
  investor_id: number;

  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;

  @UpdateDateColumn({ name: 'updated_at' })
  updatedAt: Date;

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
