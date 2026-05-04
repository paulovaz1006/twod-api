import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  OneToMany,
  ManyToMany,
} from 'typeorm';
import { InfoUser } from './info-user.entity';
import { MetaToken } from './meta.entity';
import { Team } from './team.entity';

@Entity({ name: 'tb_user', schema: 'main_painel' })
export class User {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ type: 'varchar', length: 255, nullable: true })
  password: string;

  @Column({ type: 'varchar', length: 255, unique: true })
  email: string;

  @Column({ type: 'varchar', length: 255, unique: true })
  provider: string;

  @Column({ type: 'int', nullable: true })
  id_company: number;

  @Column({ type: 'int', nullable: false, default: 1 })
  id_profile: number;

  @Column({ type: 'int', name: 'id_manager_user', nullable: false, default: 1 })
  idManagerUser: number;

  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;

  @UpdateDateColumn({ name: 'updated_at' })
  updatedAt: Date;

  @UpdateDateColumn({ name: 'deleted_at', nullable: true })
  deletedAt: Date;

  @Column({ type: 'boolean', name: 'is_active', default: false })
  isActive: boolean;

  @Column({ name: 'last_login_at', type: 'timestamp', nullable: true })
  lastLoginAt: Date;

  @OneToMany(() => InfoUser, (infoUser) => infoUser.user, { cascade: true })
  infoUsers: InfoUser[];

  @OneToMany(() => MetaToken, (metaToken) => metaToken.user)
  metaTokens: MetaToken;

  @ManyToMany(() => Team, (team) => team.members)
  teamsAsMember: Team[];
}
