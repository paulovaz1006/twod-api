import { Entity, PrimaryGeneratedColumn, Column } from 'typeorm';

@Entity({name:'tb_feature_flags',schema: 'main_painel'})
export class FeatureFlags {
  @PrimaryGeneratedColumn()
  id: number;

  @Column()
  name: string;

  @Column({ default: false })
  enabled: boolean;
}
