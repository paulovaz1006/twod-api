import { ApiProperty } from '@nestjs/swagger';
import { IsDateString, IsNumber, IsOptional, IsString } from 'class-validator';

export class CreateFinanceExpenseDto {
  @IsOptional()
  @IsString()
  @ApiProperty({
    example: 'eb667aad-7a18-4447-9e73-67d554d7acea',
    required: false,
  })
  expense_type_id?: string;

  @IsString()
  @ApiProperty({ example: 'Office Rent' })
  title: string;

  @IsOptional()
  @IsString()
  @ApiProperty({ example: 'Main office' })
  description?: string;

  @IsNumber()
  @ApiProperty({ example: 8500 })
  amount: number;

  @IsOptional()
  @IsDateString()
  @ApiProperty({ example: '2026-02-01', required: false })
  referenceMonth?: string;
}

export class UpdateFinanceExpenseDto {
  @IsOptional()
  @IsString()
  @ApiProperty({ example: 'Office Rent', required: false })
  title?: string;

  @IsOptional()
  @IsString()
  @ApiProperty({ example: 'Main office', required: false })
  description?: string;

  @IsOptional()
  @IsNumber()
  @ApiProperty({ example: 8500, required: false })
  amount?: number;

  @IsOptional()
  @IsDateString()
  @ApiProperty({ example: '2026-02-01', required: false })
  referenceMonth?: string;
}

export class CreateFinanceGoalDto {
  @IsNumber()
  @ApiProperty({ example: 150 })
  roiTarget: number;

  @IsOptional()
  @IsDateString()
  @ApiProperty({ example: '2026-02-01', required: false })
  referenceDate?: string;
}

export class UpdateFinanceGoalDto {
  @IsOptional()
  @IsNumber()
  @ApiProperty({ example: 150, required: false })
  roiTarget?: number;

  @IsOptional()
  @IsDateString()
  @ApiProperty({ example: '2026-02-01', required: false })
  referenceDate?: string;
}

export class UpdateMonthlyClosingMetaDto {
  @IsString()
  @ApiProperty({ example: 'twod' })
  companyName: string;

  @IsNumber()
  @ApiProperty({ example: 3 })
  month: number;

  @IsNumber()
  @ApiProperty({ example: 150 })
  roiTarget: number;
}
