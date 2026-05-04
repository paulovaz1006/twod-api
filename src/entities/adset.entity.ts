import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  ManyToOne,
  JoinColumn,
  CreateDateColumn,
  UpdateDateColumn,
} from 'typeorm';
import { StatusAdset } from './status-adset.entity';
import { ActionAdset } from './action-adset.entity';

@Entity({schema: 'main_painel'})
export class Adset {
  @PrimaryGeneratedColumn()
  id: number;

  @Column()
  name: string;

  @Column('decimal')
  daily_limit: number;

  @Column()
  event_type: string;

  @Column()
  event: string;

  @Column('decimal')
  spend: number;

  @Column('decimal')
  cpr: number;

  @Column('decimal')
  cpc: number;

  @Column('decimal')
  ctr: number;

  @ManyToOne(() => StatusAdset)
  @JoinColumn({ name: 'id_status_campaign' })
  statusAdset: StatusAdset;

  @ManyToOne(() => ActionAdset)
  @JoinColumn({ name: 'id_action_campaign' })
  actionAdset: ActionAdset;

  @CreateDateColumn()
  created_at: Date;

  @UpdateDateColumn()
  updated_at: Date;
}
