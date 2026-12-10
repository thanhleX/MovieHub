import { Body, Controller, Delete, Get, Param, Patch, Post } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { Role } from '@moviehub/shared';
import { Public, ResponseMessage, Roles } from '../../common/decorators/metadata.decorators';
import { CreateSeasonDto, UpdateSeasonDto } from './dto/seasons.dto';
import { SeasonsService } from './seasons.service';

@ApiTags('Seasons')
@Controller({ version: '1' })
export class SeasonsController {
  constructor(private readonly seasonsService: SeasonsService) {}

  @Public()
  @Get('movies/:movieId/seasons')
  @ApiOperation({ summary: 'Danh sách season và tập phim theo movieId' })
  listByMovie(@Param('movieId') movieId: string) {
    return this.seasonsService.listByMovie(movieId);
  }

  @ApiBearerAuth()
  @Roles(Role.ADMIN)
  @Post('admin/movies/:movieId/seasons')
  @ApiOperation({ summary: 'Thêm season mới cho series (Admin)' })
  @ResponseMessage('Tạo season thành công')
  create(@Param('movieId') movieId: string, @Body() dto: CreateSeasonDto) {
    return this.seasonsService.create(movieId, dto);
  }

  @ApiBearerAuth()
  @Roles(Role.ADMIN)
  @Patch('admin/seasons/:id')
  @ApiOperation({ summary: 'Cập nhật season (Admin)' })
  @ResponseMessage('Cập nhật season thành công')
  update(@Param('id') id: string, @Body() dto: UpdateSeasonDto) {
    return this.seasonsService.update(id, dto);
  }

  @ApiBearerAuth()
  @Roles(Role.ADMIN)
  @Delete('admin/seasons/:id')
  @ApiOperation({ summary: 'Xóa season (Admin)' })
  @ResponseMessage('Xóa season thành công')
  remove(@Param('id') id: string) {
    return this.seasonsService.remove(id);
  }
}
