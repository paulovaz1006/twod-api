import { Entity, PrimaryGeneratedColumn, Column } from 'typeorm';

@Entity({schema: 'main_painel'})
export class ReportType {
  @PrimaryGeneratedColumn()
  id: number;

  @Column()
  name: string;
}
