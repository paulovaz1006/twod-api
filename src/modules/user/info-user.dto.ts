import {
  IsNotEmpty,
  IsOptional,
  IsString,
  IsNumber,
  Length,
} from 'class-validator';

export class InfoUserDto {
  @IsNotEmpty()
  @IsString()
  @Length(1, 150)
  fullName: string;

  @IsOptional()
  @IsString()
  @Length(1, 100)
  bankName?: string;

  @IsOptional()
  @IsString()
  @Length(1, 10)
  bankCode?: string;

  @IsOptional()
  @IsString()
  @Length(1, 15)
  bankType?: string;

  @IsNotEmpty()
  site: string[] | { id: number }[];

  @IsNotEmpty()
  @IsNumber()
  percent: number;

  @IsOptional()
  @IsString()
  @Length(1, 20)
  branch?: string;

  @IsOptional()
  @IsString()
  @Length(1, 20)
  accountNumber?: string;

  @IsOptional()
  @IsString()
  @Length(1, 5)
  accountCheckDigit?: string;

  @IsOptional()
  @IsString()
  @Length(1, 150)
  pixKey?: string;

  @IsOptional()
  @IsString()
  @Length(1, 20)
  whatsappNumber?: string;

  @IsOptional()
  @IsString()
  profilePhoto?: string;

  @IsOptional()
  @IsString()
  @Length(1, 20)
  cpf?: string;

  @IsOptional()
  @IsString()
  @Length(1, 100)
  city?: string;

  @IsOptional()
  @IsString()
  @Length(1, 100)
  state?: string;

  @IsOptional()
  @IsString()
  socialMediaLinks?: { social_media: string; link: string }[];

  @IsNotEmpty()
  @IsNumber()
  userId: number;
}
