import {
  Body,
  Controller,
  Delete,
  Get,
  Headers,
  HttpCode,
  HttpStatus,
  Param,
  Patch,
  Post,
} from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { Role } from '@moviehub/shared';
import { Public, ResponseMessage, Roles } from '../../common/decorators/metadata.decorators';
import {
  CreateCloudflareUploadDto,
  CreateVideoSourceDto,
  UpdateVideoSourceDto,
} from './dto/video-sources.dto';
import { CloudflareWebhookPayload, VideoSourcesService } from './video-sources.service';

@ApiTags('Video Sources')
@Controller({ version: '1' })
export class VideoSourcesController {
  constructor(private readonly videoSourcesService: VideoSourcesService) {}

  @Public()
  @Get('episodes/:episodeId/sources')
  @ApiOperation({ summary: 'Danh sách nguồn phát đang hoạt động của một tập phim' })
  listPublicByEpisode(@Param('episodeId') episodeId: string) {
    return this.videoSourcesService.listPublicByEpisode(episodeId);
  }

  @ApiBearerAuth()
  @Roles(Role.ADMIN)
  @Get('admin/episodes/:episodeId/sources')
  @ApiOperation({ summary: 'Danh sách tất cả nguồn phát của tập phim (Admin)' })
  listAdminByEpisode(@Param('episodeId') episodeId: string) {
    return this.videoSourcesService.listAdminByEpisode(episodeId);
  }

  @ApiBearerAuth()
  @Roles(Role.ADMIN)
  @Post('admin/episodes/:episodeId/sources')
  @ApiOperation({ summary: 'Thêm nguồn phát Embed hoặc External URL cho tập phim (Admin)' })
  @ResponseMessage('Thêm nguồn phát thành công')
  create(@Param('episodeId') episodeId: string, @Body() dto: CreateVideoSourceDto) {
    return this.videoSourcesService.create(episodeId, dto);
  }

  @ApiBearerAuth()
  @Roles(Role.ADMIN)
  @Patch('admin/video-sources/:id')
  @ApiOperation({ summary: 'Cập nhật nguồn phát (Admin)' })
  @ResponseMessage('Cập nhật nguồn phát thành công')
  update(@Param('id') id: string, @Body() dto: UpdateVideoSourceDto) {
    return this.videoSourcesService.update(id, dto);
  }

  @ApiBearerAuth()
  @Roles(Role.ADMIN)
  @Delete('admin/video-sources/:id')
  @ApiOperation({ summary: 'Xóa nguồn phát (Admin)' })
  @ResponseMessage('Xóa nguồn phát thành công')
  remove(@Param('id') id: string) {
    return this.videoSourcesService.remove(id);
  }

  @ApiBearerAuth()
  @Roles(Role.ADMIN)
  @Post('admin/episodes/:episodeId/sources/cloudflare/upload-url')
  @ApiOperation({ summary: 'Tạo one-time upload URL cho Cloudflare Stream (Admin)' })
  @ResponseMessage('Tạo upload URL thành công')
  createCloudflareUpload(
    @Param('episodeId') episodeId: string,
    @Body() dto: CreateCloudflareUploadDto,
  ) {
    return this.videoSourcesService.createCloudflareDirectUpload(episodeId, dto);
  }

  @ApiBearerAuth()
  @Roles(Role.ADMIN)
  @Post('admin/video-sources/:id/sync-cloudflare')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Đồng bộ trạng thái video từ Cloudflare Stream (Admin)' })
  @ResponseMessage('Đồng bộ trạng thái Cloudflare thành công')
  syncCloudflareStatus(@Param('id') id: string) {
    return this.videoSourcesService.syncCloudflareStatus(id);
  }

  @Public()
  @Post('webhooks/cloudflare-stream')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Webhook nhận trạng thái xử lý video từ Cloudflare Stream' })
  handleCloudflareWebhook(
    @Body() payload: CloudflareWebhookPayload,
    @Headers('webhook-signature') signature?: string,
  ) {
    return this.videoSourcesService.handleCloudflareWebhook(payload, signature);
  }
}
