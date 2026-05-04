import { Entity, PrimaryGeneratedColumn, Column } from 'typeorm';


@Entity({name:'tb_profile',schema: 'main_painel'})
export class Profile {
  @PrimaryGeneratedColumn()
  id: number;

  @Column()
  name: string;
}
