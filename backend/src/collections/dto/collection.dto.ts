import {
  IsString,
  IsOptional,
  IsUUID,
  IsEnum,
  IsBoolean,
  MinLength,
  MaxLength,
} from 'class-validator';
import { PaginationDto } from '../../common/dto/pagination.dto';

export enum TargetTypeEnum {
  question = 'question',
  answer = 'answer',
  article = 'article',
  moment = 'moment',
}

export class CreateCollectionDto {
  @IsEnum(TargetTypeEnum)
  targetType!: TargetTypeEnum;

  @IsUUID()
  targetId!: string;

  @IsOptional()
  @IsUUID()
  folderId?: string;
}

export class RemoveCollectionDto {
  @IsEnum(TargetTypeEnum)
  targetType!: TargetTypeEnum;

  @IsUUID()
  targetId!: string;
}

export class CollectionFilterDto extends PaginationDto {
  @IsOptional()
  @IsEnum(TargetTypeEnum)
  targetType?: TargetTypeEnum;

  @IsOptional()
  @IsUUID()
  folderId?: string;
}

export class CreateCollectionFolderDto {
  @IsString()
  @MinLength(1)
  @MaxLength(50)
  name!: string;

  @IsOptional()
  @IsString()
  @MaxLength(200)
  description?: string;

  @IsOptional()
  @IsBoolean()
  isPublic?: boolean;
}

export class UpdateCollectionFolderDto {
  @IsOptional()
  @IsString()
  @MinLength(1)
  @MaxLength(50)
  name?: string;

  @IsOptional()
  @IsString()
  @MaxLength(200)
  description?: string;

  @IsOptional()
  @IsBoolean()
  isPublic?: boolean;
}
