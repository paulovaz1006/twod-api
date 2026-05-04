import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  ManyToOne,
  JoinColumn,
} from 'typeorm';
import { User } from './user.entity';

@Entity({ name: 'tb_sites', schema: 'main_painel' })
export class Sites {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ name: 'domain', type: 'varchar' })
  domain: string;

  @Column({ name: 'name', type: 'text', nullable: true })
  name: string;

  @Column({ name: 'cover_photo', type: 'text', nullable: true })
  cover_photo: string;

  @Column({ name: 'manager_id', type: 'int', nullable: true })
  manager_id: number | null;

  @ManyToOne(() => User, { nullable: true, onDelete: 'SET NULL' })
  @JoinColumn({ name: 'manager_id' })
  manager: User;

  @Column({ name: 'in_active_view', type: 'boolean', default: false })
  in_active_view: boolean;

  @Column({ name: 'created_at', type: 'timestamp', default: () => 'CURRENT_TIMESTAMP' })
  created_at: Date;

  @Column({ name: 'updated_at', type: 'timestamp', default: () => 'CURRENT_TIMESTAMP' })
  updated_at: Date;

  @Column({ name: 'user_id', type: 'jsonb', nullable: true, default: () => "'{}'" })
  user_id: number[] | Record<string, unknown>;

  @Column({ name: 'user_name', type: 'text', nullable: true })
  user_name: string;

  @Column({ name: 'user_email', type: 'text', nullable: true })
  user_email: string;

  @Column({ name: 'wordpress_api_key', type: 'text', nullable: true })
  wordpress_api_key: string;

  @Column({ name: 'vercheck_api_token', type: 'text', nullable: true })
  vercheck_api_token: string;

  @Column({ name: 'default_language', type: 'text', nullable: true })
  default_language: string;

  @Column({ name: 'category', type: 'text', array: true, nullable: true })
  category: string[];

  @Column({ name: 'site_type', type: 'text', nullable: true, default: 'wp' })
  site_type: string;

  @Column({ name: 'hosting', type: 'varchar', nullable: true })
  hosting: string;

  @Column({ name: 'order_id', type: 'varchar', nullable: true })
  order_id: string;

  @Column({ name: 'gam', type: 'varchar', nullable: true })
  gam: string;

  @Column({ name: 'timezone', type: 'varchar', nullable: true })
  timezone: string;
}
