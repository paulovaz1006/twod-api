import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
} from 'typeorm';

@Entity('tb_finance_company', { schema: 'main_painel' })
export class FinanceCompany {
  @PrimaryGeneratedColumn('increment', { type: 'bigint' })
  id: string;

  @Column({
    name: 'total_revenue',
    type: 'numeric',
    precision: 14,
    scale: 2,
    nullable: true,
  })
  totalRevenue: number | null;

  @Column({
    name: 'total_investment',
    type: 'numeric',
    precision: 14,
    scale: 2,
    nullable: true,
  })
  totalInvestment: number | null;

  @Column({
    name: 'total_profit',
    type: 'numeric',
    precision: 14,
    scale: 2,
    nullable: true,
  })
  totalProfit: number | null;

  @Column({
    name: 'total_commissions',
    type: 'numeric',
    precision: 14,
    scale: 2,
    nullable: true,
  })
  totalCommissions: number | null;

  @Column({
    name: 'contingency_amount',
    type: 'numeric',
    precision: 14,
    scale: 2,
    nullable: true,
  })
  contingencyAmount: number | null;

  @Column({
    name: 'roi_percentage',
    type: 'numeric',
    precision: 8,
    scale: 2,
    nullable: true,
  })
  roiPercentage: number | null;

  @Column({
    name: 'revshare_percentage',
    type: 'numeric',
    precision: 8,
    scale: 2,
    nullable: true,
  })
  revsharePercentage: number | null;

  @Column({ name: 'reference_month', type: 'date', nullable: true })
  referenceMonth: Date | null;

  @CreateDateColumn({
    name: 'created_at',
    type: 'timestamp',
    default: () => 'NOW()',
  })
  createdAt: Date;

  @UpdateDateColumn({
    name: 'updated_at',
    type: 'timestamp',
    default: () => 'NOW()',
  })
  updatedAt: Date;

  @Column({
    name: 'roi_target',
    type: 'numeric',
    nullable: true,
  })
  roiTarget: number | null;

  @Column({
    name: 'company_id',
    type: 'int8',
    nullable: true,
  })
  companyId: string | null;

  @Column({
    name: 'total_active_view',
    type: 'numeric',
    nullable: true,
  })
  totalActiveView: number | null;
}
