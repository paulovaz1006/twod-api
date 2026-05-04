import { IsString, IsOptional, IsArray, IsIn, IsISO8601 } from 'class-validator';

export class CreateCampaignDto {
  @IsString()
  name: string;

  @IsString()
  @IsIn([
    'BRAND_AWARENESS',
    'REACH',
    'TRAFFIC',
    'ENGAGEMENT',
    'APP_INSTALLS',
    'VIDEO_VIEWS',
    'LEAD_GENERATION',
    'MESSAGES',
    'CONVERSIONS',
    'CATALOG_SALES',
    'STORE_TRAFFIC',
    'LINK_CLICKS',
  ])
  objective: string;

  @IsString()
  @IsIn(['ACTIVE', 'PAUSED'])
  status: string;

  @IsArray()
  @IsOptional()
  special_ad_categories?: string[];

  @IsISO8601()
  @IsOptional()
  start_time?: string;

  @IsISO8601()
  @IsOptional()
  stop_time?: string;

  @IsString()
  @IsOptional()
  daily_budget?: string;

  @IsString()
  @IsOptional()
  bid_strategy?: string;
}
