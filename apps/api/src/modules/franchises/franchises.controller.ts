import { Body, Controller, Delete, Get, Param, Patch, Post, Query } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { Role } from '@moviehub/shared';
import { Public, ResponseMessage, Roles } from '../../common/decorators/metadata.decorators';
import { CreateFranchiseDto, FranchisesQueryDto, UpdateFranchiseDto } from './dto/franchises.dto';
import { FranchisesService } from './franchises.service';

@ApiTags('Franchises')
@Controller({ version: '1' })
export class FranchisesController {
  constructor(private readonly franchisesService: FranchisesService) {}

  @Public()
  @Get('franchises')
  @ApiOperation({ summary: 'Danh sách Franchise / Vũ trụ phim' })
  list(@Query() query: FranchisesQueryDto) {
    return this.franchisesService.list(query);
  }

  @Public()
  @Get('franchises/:slug')
  @ApiOperation({ summary: 'Chi tiết Franchise và các phim thuộc cùng vũ trụ' })
  findBySlug(@Param('slug') slug: string) {
    return this.franchisesService.findBySlug(slug);
  }

  @ApiBearerAuth()
  @Roles(Role.ADMIN)
  @Post('admin/franchises')
  @ApiOperation({ summary: 'Tạo Franchise mới (Admin)' })
  @ResponseMessage('Tạo franchise thành công')
  create(@Body() dto: CreateFranchiseDto) {
    return this.franchisesService.create(dto);
  }

  @ApiBearerAuth()
  @Roles(Role.ADMIN)
  @Patch('admin/franchises/:id')
  @ApiOperation({ summary: 'Cập nhật Franchise (Admin)' })
  @ResponseMessage('Cập nhật franchise thành công')
  update(@Param('id') id: string, @Body() dto: UpdateFranchiseDto) {
    return this.franchisesService.update(id, dto);
  }

  @ApiBearerAuth()
  @Roles(Role.ADMIN)
  @Delete('admin/franchises/:id')
  @ApiOperation({ summary: 'Xóa Franchise (Admin)' })
  @ResponseMessage('Xóa franchise thành công')
  remove(@Param('id') id: string) {
    return this.franchisesService.remove(id);
  }
}
