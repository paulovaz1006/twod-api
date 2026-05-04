import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  ManyToOne,
  JoinColumn,
  UpdateDateColumn,
  CreateDateColumn,
} from 'typeorm';
import { User } from './user.entity';

@Entity({ name: 'tb_meta_token', schema: 'main_painel' })
export class MetaToken {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ type: 'text', name: 'short_token' })
  shortToken: string;

  @Column({ type: 'text', name: 'long_token' })
  longToken: string;

  @CreateDateColumn()
  created_at: Date;

  @UpdateDateColumn()
  updated_at: Date;

  @ManyToOne(() => User, (user) => user.metaTokens, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'id_user' })
  user: User;
}
