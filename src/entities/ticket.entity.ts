import {
  Column,
  CreateDateColumn,
  Entity,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';

@Entity({ name: 'tb_ticket', schema: 'main_painel' })
export class Ticket {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ name: 'title', type: 'varchar' })
  title: string;

  @Column({ name: 'user_id_created', type: 'varchar' })
  userIdCreated: string;

  @Column({ name: 'description', type: 'varchar' })
  description: string;

  @Column({ name: 'type_id', type: 'int' })
  typeId: number;

  @Column({ name: 'status_id', type: 'int' })
  statusId: number;

  @CreateDateColumn({ name: 'created_at', type: 'timestamp' })
  createdAt: Date;

  @UpdateDateColumn({ name: 'updated_at', type: 'timestamp' })
  updatedAt: Date;
}
