import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
} from 'typeorm';

@Entity('tb_finance_manager_daily_closing', { schema: 'main_painel' })
export class TbFinanceManagerDailyClosing {
  @Column({ name: 'domain', type: 'varchar', length: 150, nullable: true })
  domain: string;

  @Column({
    name: 'total_active_view',
    type: 'numeric',
    precision: 15,
    scale: 2,
    default: 0,
  })
  totalActiveView: number;

  @Column({
    name: 'total_roi',
    type: 'numeric',
    precision: 15,
    scale: 2,
    default: 0,
  })
  totalRoi: number;

  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ name: 'manager_id', type: 'uuid' })
  managerId: string;

  @Column({
    name: 'total_revenue',
    type: 'numeric',
    precision: 15,
    scale: 2,
    default: 0,
  })
  totalRevenue: number;

  @Column({
    name: 'total_investment',
    type: 'numeric',
    precision: 15,
    scale: 2,
    default: 0,
  })
  totalInvestment: number;

  @Column({
    name: 'total_profit',
    type: 'numeric',
    precision: 15,
    scale: 2,
    default: 0,
  })
  totalProfit: number;

  @Column({
    name: 'total_commission',
    type: 'numeric',
    precision: 15,
    scale: 2,
    default: 0,
  })
  totalCommission: number;

  @Column({
    name: 'roi_percentage',
    type: 'numeric',
    precision: 10,
    scale: 2,
    default: 0,
  })
  roiPercentage: number;

  @Column({ name: 'date_reference', type: 'date' })
  dateReference: Date;

  @CreateDateColumn({
    name: 'created_at',
    type: 'timestamp',
    default: () => 'CURRENT_TIMESTAMP',
  })
  createdAt: Date;

  @UpdateDateColumn({
    name: 'updated_at',
    type: 'timestamp',
    default: () => 'CURRENT_TIMESTAMP',
  })
  updatedAt: Date;
}
