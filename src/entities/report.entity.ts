import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  ManyToOne,
  JoinColumn,
  CreateDateColumn,
  UpdateDateColumn,
} from 'typeorm';
import { ReportType } from './report-type.entity';

@Entity({ name: 'tb_report', schema: 'main_painel' })
export class Report {
  @PrimaryGeneratedColumn()
  id: number;

  @Column()
  name: string;

  @ManyToOne(() => ReportType)
  @JoinColumn({ name: 'id_report_type' })
  reportType: ReportType;

  @CreateDateColumn()
  created_at: Date;

  @UpdateDateColumn()
  updated_at: Date;
}
