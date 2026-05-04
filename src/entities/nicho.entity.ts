import { Entity, PrimaryGeneratedColumn, Column } from 'typeorm';

@Entity({schema: 'main_painel'})
export class Nicho {
  @PrimaryGeneratedColumn()
  id: number;

  @Column()
  name: string;
}
