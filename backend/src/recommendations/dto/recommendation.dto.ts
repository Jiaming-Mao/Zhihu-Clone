import {
  IsNumber,
  IsOptional,
  Min,
  Max,
} from 'class-validator';

export class RecommendationLimitDto {
  @IsOptional()
  @IsNumber()
  @Min(1)
  @Max(50)
  limit?: number;
}
