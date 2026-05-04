import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  ManyToOne,
  JoinColumn,
} from 'typeorm';
import { TbExpenseType } from './expense_type.entity';

@Entity({ schema: 'main_painel', name: 'tb_expenses' })
export class TbExpense {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ name: 'expense_type_id', type: 'uuid' })
  expenseTypeId: string;

  @ManyToOne(() => TbExpenseType, { onDelete: 'RESTRICT' })
  @JoinColumn({ name: 'expense_type_id' })
  expenseType: TbExpenseType;

  @Column({ type: 'varchar', length: 255 })
  title: string;

  @Column({ type: 'numeric', precision: 15, scale: 2 })
  amount: number;

  @Column({ name: 'reference_month', type: 'date' })
  referenceMonth: string;

  @Column({
    name: 'created_at',
    type: 'timestamp',
    default: () => 'CURRENT_TIMESTAMP',
  })
  createdAt: Date;

  @Column({
    name: 'updated_at',
    type: 'timestamp',
    default: () => 'CURRENT_TIMESTAMP',
  })
  updatedAt: Date;
}
