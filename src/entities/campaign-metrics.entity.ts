import { Entity, Column, PrimaryGeneratedColumn } from 'typeorm';


@Entity({name:'tb_campaign_metrics',schema: 'main_painel'})
export class CampaignMetrics {
  @PrimaryGeneratedColumn()
  id: string;

  @Column()
  project: string;

  @Column()
  manager: string;

  @Column({name: "id_campaign"})
  campaignId: string;

  @Column({name: "id_post"})
  idPost: string;

  @Column({name: "country"})
  country: string;

  @Column('float') impressions: number;

  @Column('float') clicks: number;

  @Column('float') ctr: number;

  @Column('float') cpc: number;

  @Column('float') investment: number;

  @Column('float') revenue: number;

  @Column('float') cpr: number;

  @Column('float') ecpm: number;

  @Column('float') viewability: number;

  @Column('float') efficient_traffic: number;

  @Column('float') profit: number;

  @Column('float') roi: number;

  @Column({name: "result_campaign", type: 'integer'})
  resultCampaign: number;

  @Column({name: "created_at"})
  createdAt: Date;

  @Column({name: "updated_at"})
  updatedAt: Date;

  @Column({name: "actions"})
  actions: string;

  @Column({name: "origin"})
  origin: string;
}