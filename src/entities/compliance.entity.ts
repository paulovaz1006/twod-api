import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  ManyToOne,
  JoinColumn,
} from 'typeorm';
import { User } from './user.entity';

@Entity({ name: 'tb_compliance', schema: 'main_painel' })
export class Compliance {
  @PrimaryGeneratedColumn()
  id: number;

  @CreateDateColumn({ name: 'created_at', type: 'timestamp' })
  created_at: Date;

  @UpdateDateColumn({ name: 'updated_at', type: 'timestamp' })
  updated_at: Date;

  @Column({ name: 'severity', type: 'varchar', length: 50 })
  severity: string;

  @Column({ name: 'title', type: 'varchar', length: 255 })
  title: string;

  @Column({ name: 'project_domain', type: 'varchar', length: 255 })
  project_domain: string;

  @Column({ name: 'destination_url', type: 'text', nullable: true })
  destination_url: string;

  @Column({ name: 'reference', type: 'varchar', length: 100, nullable: true })
  reference: string;

  @Column({ name: 'description', type: 'text', nullable: true })
  description: string;

  @Column({ name: 'status', type: 'varchar', length: 50, default: 'em_aberto' })
  status: string;

  @Column({ name: 'responsible_id', type: 'int', nullable: true })
  responsible_id: number;

  @ManyToOne(() => User, { nullable: true, onDelete: 'SET NULL' })
  @JoinColumn({ name: 'responsible_id' })
  responsible: User;

  @Column({ name: 'creator_id', type: 'int' })
  creator_id: number;

  @ManyToOne(() => User, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'creator_id' })
  creator: User;
}
