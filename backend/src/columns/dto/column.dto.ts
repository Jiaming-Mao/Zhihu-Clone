import {
  IsString,
  IsOptional,
  IsUrl,
  MinLength,
  MaxLength,
} from 'class-validator';
import { PaginationDto } from '../../common/dto/pagination.dto';

export class CreateColumnDto {
  @IsString()
  @MinLength(2)
  @MaxLength(50)
  name!: string;

  @IsString()
  @MinLength(10)
  @MaxLength(500)
  description!: string;

  @IsOptional()
  @IsUrl()
  coverImage?: string;
}

export class UpdateColumnDto {
  @IsOptional()
  @IsString()
  @MinLength(2)
  @MaxLength(50)
  name?: string;

  @IsOptional()
  @IsString()
  @MinLength(10)
  @MaxLength(500)
  description?: string;

  @IsOptional()
  @IsUrl()
  coverImage?: string;
}

export class ColumnFilterDto extends PaginationDto {
  @IsOptional()
  @IsString()
  authorId?: string;
}
