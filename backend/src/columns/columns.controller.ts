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
import { ColumnsService } from './columns.service';
import { CreateColumnDto, UpdateColumnDto, ColumnFilterDto } from './dto/column.dto';
import { CurrentUser } from '../common/decorators/current-user.decorator';
import { PaginationDto } from '../common/dto/pagination.dto';
import { Public } from '../common/decorators/public.decorator';

@Controller('columns')
export class ColumnsController {
  constructor(private columnsService: ColumnsService) {}

  @Throttle({ default: { limit: 10, ttl: 60000 } })
  @Post()
  async create(
    @CurrentUser() user: any,
    @Body() createColumnDto: CreateColumnDto,
  ) {
    return this.columnsService.create(user.id, createColumnDto);
  }

  @Public()
  @Get()
  async findAll(@Query() filterDto: ColumnFilterDto) {
    const { offset = 0, limit = 20, ...filters } = filterDto;
    const paginationDto = { offset, limit };
    return this.columnsService.findAll(paginationDto, filterDto);
  }

  @Public()
  @Get(':id')
  async findOne(@Param('id') id: string, @CurrentUser() user?: any) {
    return this.columnsService.findOne(id, user?.id);
  }

  @Public()
  @Get(':columnId/articles')
  async findArticles(
    @Param('columnId') columnId: string,
    @Query() paginationDto: PaginationDto,
  ) {
    return this.columnsService.findArticles(columnId, paginationDto);
  }

  @Throttle({ default: { limit: 10, ttl: 60000 } })
  @Patch(':id')
  async update(
    @Param('id') id: string,
    @CurrentUser() user: any,
    @Body() updateColumnDto: UpdateColumnDto,
  ) {
    return this.columnsService.update(id, user.id, updateColumnDto);
  }

  @Throttle({ default: { limit: 10, ttl: 60000 } })
  @Delete(':id')
  async remove(@Param('id') id: string, @CurrentUser() user: any) {
    return this.columnsService.remove(id, user.id);
  }

  @Post(':id/follow')
  async follow(@Param('id') id: string, @CurrentUser() user: any) {
    return this.columnsService.follow(id, user.id);
  }

  @Delete(':id/follow')
  async unfollow(@Param('id') id: string, @CurrentUser() user: any) {
    return this.columnsService.unfollow(id, user.id);
  }
}
