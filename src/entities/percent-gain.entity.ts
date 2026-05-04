import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
} from 'typeorm';

@Entity('tb_percent_gain', { schema: 'main_painel' })
export class PercentGain {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ name: 'id_user', type: 'integer', nullable: false })
  idUser: number;

  @Column({
    name: 'percent',
    type: 'numeric',
    precision: 5,
    scale: 2,
    nullable: false,
  })
  percent: number;

  @CreateDateColumn({
    name: 'created_at',
    type: 'timestamp',
    default: () => 'NOW()',
  })
  createdAt: Date;

  @UpdateDateColumn({
    name: 'updated_at',
    type: 'timestamp',
    default: () => 'NOW()',
  })
  updatedAt: Date;
}
