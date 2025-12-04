import {
  Controller,
  Get,
  Patch,
  Post,
  Delete,
  Param,
  Body,
  Query,
} from '@nestjs/common';
import { Throttle } from '@nestjs/throttler';
import { UsersService } from './users.service';
import { UpdateProfileDto } from './dto/user.dto';
import { CurrentUser } from '../common/decorators/current-user.decorator';
import { PaginationDto } from '../common/dto/pagination.dto';
import { Public } from '../common/decorators/public.decorator';

@Controller('users')
export class UsersController {
  constructor(private usersService: UsersService) {}

  @Get('me')
  async getMe(@CurrentUser() user: any) {
    return this.usersService.getProfile(user.id);
  }

  @Throttle({ default: { limit: 10, ttl: 60000 } }) // Rate limit: 10 req/min
  @Patch('me')
  async updateMe(
    @CurrentUser() user: any,
    @Body() updateProfileDto: UpdateProfileDto,
  ) {
    return this.usersService.updateProfile(user.id, updateProfileDto);
  }

  @Public()
  @Get(':id')
  async getUser(@Param('id') id: string, @CurrentUser() user: any) {
    return this.usersService.getProfile(id, user?.id);
  }

  @Throttle({ default: { limit: 20, ttl: 60000 } }) // Rate limit: 20 req/min
  @Post(':id/follow')
  async followUser(@Param('id') id: string, @CurrentUser() user: any) {
    return this.usersService.followUser(user.id, id);
  }

  @Throttle({ default: { limit: 20, ttl: 60000 } }) // Rate limit: 20 req/min
  @Delete(':id/follow')
  async unfollowUser(@Param('id') id: string, @CurrentUser() user: any) {
    return this.usersService.unfollowUser(user.id, id);
  }

  @Public()
  @Get(':id/followers')
  async getFollowers(
    @Param('id') id: string,
    @Query() paginationDto: PaginationDto,
  ) {
    return this.usersService.getFollowers(id, paginationDto);
  }

  @Public()
  @Get(':id/following')
  async getFollowing(
    @Param('id') id: string,
    @Query() paginationDto: PaginationDto,
  ) {
    return this.usersService.getFollowing(id, paginationDto);
  }
}
