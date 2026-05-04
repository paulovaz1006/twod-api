import { Entity, PrimaryGeneratedColumn, Column } from 'typeorm';

@Entity({schema: 'main_painel'})
export class ActionAdset {
  @PrimaryGeneratedColumn()
  id: number;

  @Column()
  name: string;
}
