import { Entity, PrimaryGeneratedColumn, Column } from 'typeorm';

@Entity({ schema: 'investor', name: 'tb_status' })
export class InvestmentStatus {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ type: 'text' })
  status: string;

  @Column({ type: 'text' })
  type: string;
}
