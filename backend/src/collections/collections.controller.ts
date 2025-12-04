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
import { CollectionsService } from './collections.service';
import {
  CreateCollectionDto,
  CollectionFilterDto,
  CreateCollectionFolderDto,
  UpdateCollectionFolderDto,
  TargetTypeEnum,
} from './dto/collection.dto';
import { CurrentUser } from '../common/decorators/current-user.decorator';

@Controller()
export class CollectionsController {
  constructor(private collectionsService: CollectionsService) {}

  @Post('collections')
  async create(
    @CurrentUser() user: any,
    @Body() createCollectionDto: CreateCollectionDto,
  ) {
    return this.collectionsService.create(user.id, createCollectionDto);
  }

  @Delete('collections')
  async remove(
    @CurrentUser() user: any,
    @Query('targetType') targetType: TargetTypeEnum,
    @Query('targetId') targetId: string,
  ) {
    return this.collectionsService.remove(user.id, targetType, targetId);
  }

  @Get('collections')
  async findAll(
    @CurrentUser() user: any,
    @Query() filterDto: CollectionFilterDto,
  ) {
    return this.collectionsService.findAll(user.id, filterDto);
  }

  // Collection Folders
  @Post('collection-folders')
  async createFolder(
    @CurrentUser() user: any,
    @Body() createFolderDto: CreateCollectionFolderDto,
  ) {
    return this.collectionsService.createFolder(user.id, createFolderDto);
  }

  @Get('collection-folders')
  async findFolders(
    @CurrentUser() user: any,
    @Query('userId') queryUserId?: string,
  ) {
    return this.collectionsService.findFolders(user.id, queryUserId);
  }

  @Patch('collection-folders/:id')
  async updateFolder(
    @Param('id') id: string,
    @CurrentUser() user: any,
    @Body() updateFolderDto: UpdateCollectionFolderDto,
  ) {
    return this.collectionsService.updateFolder(id, user.id, updateFolderDto);
  }

  @Delete('collection-folders/:id')
  async removeFolder(
    @Param('id') id: string,
    @CurrentUser() user: any,
  ) {
    return this.collectionsService.removeFolder(id, user.id);
  }
}
