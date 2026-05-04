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

@Entity({ name: 'tb_company', schema: 'investor' })
export class InvestmentCompany {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ length: 255 })
  name: string;

  @Column({ length: 20 })
  cnpj: string;

  @CreateDateColumn({ type: 'timestamp' })
  created_at: Date;

  @UpdateDateColumn({ type: 'timestamp' })
  updated_at: Date;

  @Column()
  investor_id: number;

  @ManyToOne(() => Investor, investor => investor.companies)
  @JoinColumn({ name: 'investor_id' })
  investor: Investor;
}
