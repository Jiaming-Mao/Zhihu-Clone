import {
  Controller,
  Get,
  Post,
  Patch,
  Delete,
  Param,
  Body,
  Query,
} from '@nestjs/common';
import { Throttle } from '@nestjs/throttler';
import { MessagesService } from './messages.service';
import { CreateMessageDto, ConversationFilterDto, MessageFilterDto } from './dto/message.dto';
import { CurrentUser } from '../common/decorators/current-user.decorator';

@Controller()
export class MessagesController {
  constructor(private messagesService: MessagesService) {}

  @Throttle({ default: { limit: 30, ttl: 60000 } })
  @Post('messages')
  async sendMessage(
    @CurrentUser() user: any,
    @Body() createMessageDto: CreateMessageDto,
  ) {
    return this.messagesService.sendMessage(user.id, createMessageDto);
  }

  @Get('conversations')
  async getConversations(
    @CurrentUser() user: any,
    @Query() filterDto: ConversationFilterDto,
  ) {
    return this.messagesService.getConversations(user.id, filterDto);
  }

  @Get('conversations/:conversationId/messages')
  async getMessages(
    @Param('conversationId') conversationId: string,
    @CurrentUser() user: any,
    @Query() filterDto: MessageFilterDto,
  ) {
    return this.messagesService.getMessages(conversationId, user.id, filterDto);
  }

  @Patch('conversations/:conversationId/read')
  async markAsRead(
    @Param('conversationId') conversationId: string,
    @CurrentUser() user: any,
  ) {
    return this.messagesService.markConversationAsRead(conversationId, user.id);
  }

  @Delete('conversations/:conversationId')
  async deleteConversation(
    @Param('conversationId') conversationId: string,
    @CurrentUser() user: any,
  ) {
    return this.messagesService.deleteConversation(conversationId, user.id);
  }
}
