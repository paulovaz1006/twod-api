import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  ManyToOne,
  JoinColumn,
  CreateDateColumn,
  UpdateDateColumn,
} from 'typeorm';
import { Adset } from './adset.entity';

@Entity({ name: 'tb_log_adset', schema: 'main_painel' })
export class LogAdset {
  @PrimaryGeneratedColumn()
  id: number;

  @Column()
  tipo: string;

  @Column('text')
  requisitions: string;

  @Column('text')
  new_values: string;

  @Column()
  date_time: Date;

  @ManyToOne(() => Adset)
  @JoinColumn({ name: 'id_adset' })
  adset: Adset;

  @CreateDateColumn()
  created_at: Date;

  @UpdateDateColumn()
  updated_at: Date;
}
