import {
  IsString,
  IsUUID,
  MinLength,
  MaxLength,
} from 'class-validator';
import { PaginationDto } from '../../common/dto/pagination.dto';

export class CreateMessageDto {
  @IsUUID()
  recipientId!: string;

  @IsString()
  @MinLength(1)
  @MaxLength(500)
  content!: string;
}

export class ConversationFilterDto extends PaginationDto {}

export class MessageFilterDto extends PaginationDto {}
