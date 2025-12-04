import {
  IsString,
  IsOptional,
  IsEnum,
  IsNumber,
  Min,
  Max,
} from 'class-validator';

export enum TrendingPeriod {
  hour = 'hour',
  day = 'day',
  week = 'week',
  month = 'month',
}

export class TrendingQuestionsDto {
  @IsOptional()
  @IsNumber()
  @Min(1)
  @Max(100)
  limit?: number;

  @IsOptional()
  @IsEnum(TrendingPeriod)
  period?: TrendingPeriod;
}

export class TrendingSearchesDto {
  @IsOptional()
  @IsNumber()
  @Min(1)
  @Max(50)
  limit?: number;
}

export class TrendingTopicsDto {
  @IsOptional()
  @IsNumber()
  @Min(1)
  @Max(50)
  limit?: number;
}
