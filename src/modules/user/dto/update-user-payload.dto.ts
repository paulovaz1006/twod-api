import { ApiPropertyOptional } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { IsOptional, ValidateNested } from 'class-validator';
import { UpdateUserDto } from './update-user.dto';
import { UpdateInfoUserDto } from './update-info-user.dto';

export class UpdateUserPayloadDto {
  @ApiPropertyOptional({ type: UpdateUserDto })
  @IsOptional()
  @ValidateNested()
  @Type(() => UpdateUserDto)
  user?: UpdateUserDto;

  @ApiPropertyOptional({ type: UpdateInfoUserDto })
  @IsOptional()
  @ValidateNested()
  @Type(() => UpdateInfoUserDto)
  infoUser?: UpdateInfoUserDto;
}
