import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  ManyToOne,
  JoinColumn,
} from 'typeorm';
import { ReportCampaignMetric } from './report-campaign-metric.entity';

@Entity('tb_reports_countries_campagins_metrics', { schema: 'main_painel' })
export class ReportCountryCampaignMetric {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ name: 'post_report_id', type: 'integer', nullable: false })
  postReportId: number;

  @Column({ name: 'post_id', type: 'varchar', nullable: false })
  postId: string;

  @Column({ type: 'char', length: 2, nullable: false })
  country: string;

  @Column({ type: 'varchar', nullable: false })
  domain: string;

  @Column({ type: 'numeric', precision: 12, scale: 6, nullable: true })
  revenue: number;

  @Column({ type: 'numeric', precision: 12, scale: 6, nullable: true })
  investment: number;

  @Column({ type: 'numeric', precision: 10, scale: 6, nullable: true })
  cpc: number;

  @Column({ type: 'numeric', precision: 8, scale: 4, nullable: true })
  ctr: number;

  @Column({ type: 'numeric', precision: 10, scale: 4, nullable: true })
  ecpm: number;

  @Column({ type: 'integer', nullable: true })
  impressions: number;

  @Column({ type: 'numeric', precision: 12, scale: 6, nullable: true })
  profit: number;

  @Column({ type: 'numeric', precision: 8, scale: 2, nullable: true })
  roi: number;

  @Column({
    name: 'active_view_value',
    type: 'numeric',
    precision: 12,
    scale: 6,
    nullable: true,
  })
  activeViewValue: number;

  @Column({ name: 'default_url', type: 'text', nullable: true })
  defaultUrl: string;

  @Column({ name: 'date_report', type: 'varchar', nullable: true })
  dateReport: string;

  @CreateDateColumn({
    name: 'created_at',
    type: 'timestamp',
    default: () => 'NOW()',
  })
  createdAt: Date;

  @ManyToOne(() => ReportCampaignMetric, (report) => report.countries, {
    onDelete: 'CASCADE',
  })
  @JoinColumn({ name: 'post_report_id' })
  postReport: ReportCampaignMetric;
}
