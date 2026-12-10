import { Body, Controller, Delete, Get, Param, Patch, Post, Query } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { Role } from '@moviehub/shared';
import { Public, ResponseMessage, Roles } from '../../common/decorators/metadata.decorators';
import { CreateEpisodeDto, EpisodesQueryDto, UpdateEpisodeDto } from './dto/episodes.dto';
import { EpisodesService } from './episodes.service';

@ApiTags('Episodes')
@Controller({ version: '1' })
export class EpisodesController {
  constructor(private readonly episodesService: EpisodesService) {}

  @Public()
  @Get('movies/:movieId/episodes')
  @ApiOperation({ summary: 'Danh sách tập phim theo movieId (có thể lọc theo seasonId)' })
  listByMovie(@Param('movieId') movieId: string, @Query() query: EpisodesQueryDto) {
    return this.episodesService.listByMovie(movieId, query.seasonId);
  }

  @Public()
  @Get('movies/:movieSlug/episodes/:episodeSlug')
  @ApiOperation({ summary: 'Chi tiết tập phim kèm danh sách tập lân cận và nguồn phát' })
  findBySlugs(
    @Param('movieSlug') movieSlug: string,
    @Param('episodeSlug') episodeSlug: string,
  ) {
    return this.episodesService.findBySlugsPublic(movieSlug, episodeSlug);
  }

  @ApiBearerAuth()
  @Roles(Role.ADMIN)
  @Post('admin/movies/:movieId/episodes')
  @ApiOperation({ summary: 'Tạo tập phim mới cho phim/series (Admin)' })
  @ResponseMessage('Tạo tập phim thành công')
  create(@Param('movieId') movieId: string, @Body() dto: CreateEpisodeDto) {
    return this.episodesService.create(movieId, dto);
  }

  @ApiBearerAuth()
  @Roles(Role.ADMIN)
  @Patch('admin/episodes/:id')
  @ApiOperation({ summary: 'Cập nhật tập phim (Admin)' })
  @ResponseMessage('Cập nhật tập phim thành công')
  update(@Param('id') id: string, @Body() dto: UpdateEpisodeDto) {
    return this.episodesService.update(id, dto);
  }

  @ApiBearerAuth()
  @Roles(Role.ADMIN)
  @Delete('admin/episodes/:id')
  @ApiOperation({ summary: 'Xóa tập phim (Admin)' })
  @ResponseMessage('Xóa tập phim thành công')
  remove(@Param('id') id: string) {
    return this.episodesService.remove(id);
  }
}
