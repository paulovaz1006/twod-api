import { Entity, PrimaryGeneratedColumn, Column } from 'typeorm';

@Entity({schema: 'main_painel'})
export class RulesPrice {
  @PrimaryGeneratedColumn()
  id: number;

  @Column()
  name: string;
}
