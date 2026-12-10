import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
  Query,
} from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { Role } from '@moviehub/shared';
import { Public, ResponseMessage, Roles } from '../../common/decorators/metadata.decorators';
import {
  AdminMovieFilterQueryDto,
  CreateMovieDto,
  ImportTmdbMovieDto,
  MovieFilterQueryDto,
  TmdbSearchQueryDto,
  UpdateMovieDto,
} from './dto/movies.dto';
import { MoviesService } from './movies.service';

@ApiTags('Movies')
@Controller({ version: '1' })
export class MoviesController {
  constructor(private readonly moviesService: MoviesService) {}

  @Public()
  @Get('movies')
  @ApiOperation({ summary: 'Danh sách phim đã xuất bản (lọc, tìm kiếm, sắp xếp, phân trang)' })
  listPublic(@Query() query: MovieFilterQueryDto) {
    return this.moviesService.listPublic(query);
  }

  @Public()
  @Get('movies/featured')
  @ApiOperation({ summary: 'Danh sách phim nổi bật cho trang chủ' })
  listFeatured(@Query('limit') limit?: string) {
    return this.moviesService.listFeatured(limit ? Number(limit) : 6);
  }

  @Public()
  @Get('movies/:slug')
  @ApiOperation({ summary: 'Chi tiết phim / series theo slug' })
  findBySlug(@Param('slug') slug: string) {
    return this.moviesService.findBySlugPublic(slug);
  }

  @ApiBearerAuth()
  @Roles(Role.ADMIN)
  @Get('admin/movies/tmdb/search')
  @ApiOperation({ summary: 'Tìm kiếm phim trên TMDB để chuẩn bị import (Admin)' })
  searchTmdb(@Query() query: TmdbSearchQueryDto) {
    return this.moviesService.searchTmdb(query);
  }

  @ApiBearerAuth()
  @Roles(Role.ADMIN)
  @Post('admin/movies/import-tmdb')
  @ApiOperation({ summary: 'Import metadata phim từ TMDB theo tmdbId (Admin)' })
  @ResponseMessage('Import phim từ TMDB thành công')
  importFromTmdb(@Body() dto: ImportTmdbMovieDto) {
    return this.moviesService.importFromTmdb(dto);
  }

  @ApiBearerAuth()
  @Roles(Role.ADMIN)
  @Get('admin/movies')
  @ApiOperation({ summary: 'Danh sách toàn bộ phim (Admin)' })
  listAdmin(@Query() query: AdminMovieFilterQueryDto) {
    return this.moviesService.listAdmin(query);
  }

  @ApiBearerAuth()
  @Roles(Role.ADMIN)
  @Get('admin/movies/:id')
  @ApiOperation({ summary: 'Chi tiết phim theo ID (Admin)' })
  findByIdAdmin(@Param('id') id: string) {
    return this.moviesService.findByIdAdmin(id);
  }

  @ApiBearerAuth()
  @Roles(Role.ADMIN)
  @Post('admin/movies')
  @ApiOperation({ summary: 'Tạo phim hoặc series mới (Admin)' })
  @ResponseMessage('Tạo phim thành công')
  create(@Body() dto: CreateMovieDto) {
    return this.moviesService.create(dto);
  }

  @ApiBearerAuth()
  @Roles(Role.ADMIN)
  @Patch('admin/movies/:id')
  @ApiOperation({ summary: 'Cập nhật phim hoặc series (Admin)' })
  @ResponseMessage('Cập nhật phim thành công')
  update(@Param('id') id: string, @Body() dto: UpdateMovieDto) {
    return this.moviesService.update(id, dto);
  }

  @ApiBearerAuth()
  @Roles(Role.ADMIN)
  @Delete('admin/movies/:id')
  @ApiOperation({ summary: 'Xóa phim hoặc series (Admin)' })
  @ResponseMessage('Xóa phim thành công')
  remove(@Param('id') id: string) {
    return this.moviesService.remove(id);
  }
}
