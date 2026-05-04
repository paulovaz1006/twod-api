import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  OneToMany,
} from 'typeorm';
import { Company } from './company.entity';

@Entity({ schema: 'investor', name: 'tb_investor' })
export class Investor {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ type: 'text' })
  cpf: string;

  @Column({ type: 'text' })
  name: string;

  @Column({ type: 'boolean', default: true })
  is_active: boolean;

  @CreateDateColumn({ type: 'timestamp', name: 'created_at' })
  created_at: Date;

  @UpdateDateColumn({ type: 'timestamp', name: 'updated_at' })
  updated_at: Date;

  @Column({ type: 'text', nullable: true })
  email: string | null;

  @Column({ type: 'text', nullable: true })
  password: string | null;

  @OneToMany(() => Company, company => company.id)
  companies: Company[];
}
