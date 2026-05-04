import { Column, CreateDateColumn, Entity, PrimaryGeneratedColumn, UpdateDateColumn } from "typeorm";

@Entity({name:'tb_short_url',schema: 'main_painel'})
export class ShortUrl {
  @PrimaryGeneratedColumn()
  id: number;

  @Column()
  origin: string;

  @Column({name:"short_url"})
  shortUrl: string;

   @CreateDateColumn()
  created_at: Date;

  @UpdateDateColumn()
  updated_at: Date;
}
