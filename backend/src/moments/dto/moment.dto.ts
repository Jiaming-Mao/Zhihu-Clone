import {
  IsString,
  IsOptional,
  IsArray,
  IsUrl,
  IsUUID,
  MinLength,
  MaxLength,
  ArrayMaxSize,
  IsBoolean,
} from 'class-validator';

export class CreateMomentDto {
  @IsString()
  @MinLength(1)
  @MaxLength(500)
  content!: string;

  @IsOptional()
  @IsArray()
  @IsUrl({}, { each: true })
  @ArrayMaxSize(9)
  images?: string[];
}

export class MomentFilterDto {
  @IsOptional()
  @IsString()
  cursor?: string;

  @IsOptional()
  limit?: number;

  @IsOptional()
  @IsUUID()
  authorId?: string;

  @IsOptional()
  @IsBoolean()
  following?: boolean;
}

export class CreateMomentCommentDto {
  @IsString()
  @MinLength(1)
  @MaxLength(500)
  body!: string;
}
