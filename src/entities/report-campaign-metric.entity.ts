import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  OneToMany,
} from 'typeorm';
import { ReportCountryCampaignMetric } from './report-country-campaign-metric.entity';

@Entity('tb_reports_campagins_metrics', { schema: 'main_painel' })
export class ReportCampaignMetric {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ name: 'post_id', type: 'varchar', length: 50, nullable: false })
  postId: string;

  @Column({ type: 'text', nullable: true })
  url: string;

  @Column({ name: 'default_url', type: 'text', nullable: true })
  defaultUrl: string;

  @Column({ type: 'varchar', length: 100, nullable: true })
  segment: string;

  @Column({ type: 'varchar', nullable: false })
  domain: string;

  @Column({ name: 'countries_totals', type: 'integer', nullable: true })
  countriesTotals: number;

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

  @Column({ name: 'active_view_value', type: 'numeric', precision: 12, scale: 6, nullable: true })
  activeViewValue: number;

  @Column({ name: 'date_report', type: 'date', nullable: true })
  dateReport: Date;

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

  @OneToMany(() => ReportCountryCampaignMetric, (country) => country.postReport)
  countries: ReportCountryCampaignMetric[];
}
