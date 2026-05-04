import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  ManyToOne,
  JoinColumn,
  CreateDateColumn,
  UpdateDateColumn,
} from 'typeorm';
import { Country } from './country.entity';
import { RulesPrice } from './rules-price.entity';
import { Profile } from './profile.entity';

@Entity({ name: 'tb_project', schema: 'main_painel' })
export class Project {
  @PrimaryGeneratedColumn()
  id: number;

  @Column()
  name: string;

  @Column('decimal')
  revenue: number;

  @Column('decimal')
  investment: number;

  @Column('decimal')
  profit: number;

  @Column('decimal')
  comission: number;

  @Column('decimal')
  roi: number;

  @ManyToOne(() => Country)
  @JoinColumn({ name: 'id_country' })
  country: Country;

  @ManyToOne(() => RulesPrice)
  @JoinColumn({ name: 'id_rule_price' })
  rulesPrice: RulesPrice;

  @ManyToOne(() => Profile)
  @JoinColumn({ name: 'id_profile' })
  profile: Profile;

  @Column()
  id_post_report: number;

  @Column()
  utm_post_report: string;

  @CreateDateColumn()
  created_at: Date;

  @UpdateDateColumn()
  updated_at: Date;
}
