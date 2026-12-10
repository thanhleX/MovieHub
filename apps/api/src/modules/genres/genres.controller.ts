import { Body, Controller, Delete, Get, Param, Patch, Post } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { Role } from '@moviehub/shared';
import { Public, ResponseMessage, Roles } from '../../common/decorators/metadata.decorators';
import { CreateGenreDto, UpdateGenreDto } from './dto/genres.dto';
import { GenresService } from './genres.service';

@ApiTags('Genres')
@Controller({ version: '1' })
export class GenresController {
  constructor(private readonly genresService: GenresService) {}

  @Public()
  @Get('genres')
  @ApiOperation({ summary: 'Lấy danh sách tất cả thể loại phim' })
  listAll() {
    return this.genresService.listAll();
  }

  @ApiBearerAuth()
  @Roles(Role.ADMIN)
  @Post('admin/genres')
  @ApiOperation({ summary: 'Tạo thể loại mới (Admin)' })
  @ResponseMessage('Tạo thể loại thành công')
  create(@Body() dto: CreateGenreDto) {
    return this.genresService.create(dto);
  }

  @ApiBearerAuth()
  @Roles(Role.ADMIN)
  @Patch('admin/genres/:id')
  @ApiOperation({ summary: 'Cập nhật thể loại (Admin)' })
  @ResponseMessage('Cập nhật thể loại thành công')
  update(@Param('id') id: string, @Body() dto: UpdateGenreDto) {
    return this.genresService.update(id, dto);
  }

  @ApiBearerAuth()
  @Roles(Role.ADMIN)
  @Delete('admin/genres/:id')
  @ApiOperation({ summary: 'Xóa thể loại (Admin)' })
  @ResponseMessage('Xóa thể loại thành công')
  remove(@Param('id') id: string) {
    return this.genresService.remove(id);
  }
}
