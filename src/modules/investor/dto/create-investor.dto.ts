import { IsString, IsBoolean, IsOptional, IsEmail, MinLength } from 'class-validator';

export class CreateInvestorDto {
  @IsString()
  cpfCnpj: string;

  @IsString()
  name: string;

  @IsString()
  company: string;

  @IsString()
  monthlyReturn: string;

  @IsString()
  initialAmount: string;

  @IsString()
  round: string;

  @IsEmail()
  email: string;

  @IsString()
  @MinLength(6)
  password: string;

  @IsOptional()
  @IsBoolean()
  is_active?: boolean;
}
