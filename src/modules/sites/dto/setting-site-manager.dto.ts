import { IsBoolean, IsInt, IsPositive } from 'class-validator';

export class SettingSiteManagerDto {
  @IsInt()
  @IsPositive()
  idGestor: number;

  @IsInt()
  @IsPositive()
  idSite: number;

  @IsBoolean()
  isActive: boolean;
}
