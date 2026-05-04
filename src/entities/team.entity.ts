import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  ManyToOne,
  ManyToMany,
  JoinTable,
  JoinColumn,
} from 'typeorm';
import { User } from './user.entity';
import { Sites } from './sites.entity';

@Entity({ name: 'tb_team', schema: 'main_painel' })
export class Team {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ type: 'varchar', length: 150 })
  name: string;

  @Column({ type: 'text', nullable: true })
  description: string;

  @Column({ type: 'text', array: true, nullable: true })
  tags: string[];

  @Column({ name: 'id_manager_user', type: 'int' })
  idManagerUser: number;

  @ManyToOne(() => User, { onDelete: 'RESTRICT' })
  @JoinColumn({ name: 'id_manager_user' })
  manager: User;

  @ManyToMany(() => User, (user) => user.teamsAsMember)
  @JoinTable({
    name: 'tb_team_member',
    schema: 'main_painel',
    joinColumn: { name: 'team_id', referencedColumnName: 'id' },
    inverseJoinColumn: { name: 'user_id', referencedColumnName: 'id' },
  })
  members: User[];

  @ManyToMany(() => Sites)
  @JoinTable({
    name: 'tb_team_site',
    schema: 'main_painel',
    joinColumn: { name: 'id_team', referencedColumnName: 'id' },
    inverseJoinColumn: { name: 'id_site', referencedColumnName: 'id' },
  })
  sites: Sites[];

  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;

  @UpdateDateColumn({ name: 'updated_at' })
  updatedAt: Date;

  @Column({ name: 'deleted_at', type: 'timestamp', nullable: true })
  deletedAt: Date;

  @Column({ type: 'boolean', name: 'is_active', default: true })
  isActive: boolean;
}
