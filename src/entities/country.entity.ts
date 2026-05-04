import { Entity, PrimaryGeneratedColumn, Column } from 'typeorm';

@Entity({schema: 'main_painel'})
export class Country {
  @PrimaryGeneratedColumn()
  id: number;

  @Column()
  country: string;

  @Column()
  codes: string;

  @Column()
  language: string;
}
