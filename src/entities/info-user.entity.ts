import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  ManyToOne,
  JoinColumn,
} from 'typeorm';
import { User } from './user.entity';

@Entity({ name: 'tb_info_user', schema: 'main_painel' })
export class InfoUser {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ name: 'full_name', type: 'varchar', length: 150 })
  fullName: string;

  @Column({ name: 'bank_name', type: 'varchar', length: 100, nullable: true })
  bankName: string;

  @Column({ name: 'bank_code', type: 'varchar', length: 10, nullable: true })
  bankCode: string;

  @Column({ name: 'bank_type', type: 'varchar', length: 15, nullable: true })
  bankType: string;

  @Column({ name: 'branch', type: 'varchar', length: 20, nullable: true })
  branch: string;

  @Column({
    name: 'account_number',
    type: 'varchar',
    length: 20,
    nullable: true,
  })
  accountNumber: string;

  @Column({
    name: 'account_check_digit',
    type: 'varchar',
    length: 5,
    nullable: true,
  })
  accountCheckDigit: string;

  @Column({ name: 'pix_key', type: 'varchar', length: 150, nullable: true })
  pixKey: string;

  @Column({
    name: 'whatsapp_number',
    type: 'varchar',
    length: 20,
    nullable: true,
  })
  whatsappNumber: string;

  @Column({ name: 'profile_photo', type: 'text', nullable: true })
  profilePhoto: string;

  @Column({ name: 'cpf', type: 'varchar', length: 20, nullable: true })
  cpf: string;

  @Column({ name: 'city', type: 'varchar', length: 100, nullable: true })
  city: string;

  @Column({ name: 'state', type: 'varchar', length: 100, nullable: true })
  state: string;

  @Column({ name: 'address', type: 'varchar', length: 250, nullable: true })
  address: string;

  @Column({ name: 'complement', type: 'varchar', length: 250, nullable: true })
  complement: string;

  @Column({ name: 'social_media_links', type: 'jsonb', nullable: true })
  socialMediaLinks: { social_media: string; link: string }[]; // array de objetos

  @ManyToOne(() => User, (user) => user.infoUsers, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'user_id' })
  user: User;
}
