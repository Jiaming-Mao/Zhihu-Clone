import {
  IsString,
  IsOptional,
  IsEnum,
  IsBoolean,
} from 'class-validator';
import { PaginationDto } from '../../common/dto/pagination.dto';

export enum NotificationTypeEnum {
  like = 'like',
  comment = 'comment',
  follow = 'follow',
  answer = 'answer',
  system = 'system',
}

export class NotificationFilterDto extends PaginationDto {
  @IsOptional()
  @IsEnum(NotificationTypeEnum)
  type?: NotificationTypeEnum;

  @IsOptional()
  @IsBoolean()
  unreadOnly?: boolean;
}
