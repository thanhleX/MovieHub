import { Controller, Get } from '@nestjs/common';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import { HealthCheckData } from '@moviehub/shared';
import { Public, ResponseMessage } from '../../common/decorators/metadata.decorators';
import { AppConfigService } from '../../config/app-config.service';
import { PrismaService } from '../../prisma/prisma.service';

@ApiTags('Health')
@Controller({ path: 'health', version: '1' })
export class HealthController {
  constructor(
    private readonly prisma: PrismaService,
    private readonly appConfig: AppConfigService,
  ) {}

  @Public()
  @Get()
  @ApiOperation({ summary: 'Kiểm tra trạng thái API và kết nối PostgreSQL' })
  @ResponseMessage('Hệ thống đang hoạt động')
  async check(): Promise<HealthCheckData> {
    let database: HealthCheckData['database'] = 'disconnected';
    try {
      await this.prisma.$queryRaw`SELECT 1`;
      database = 'connected';
    } catch {
      database = 'disconnected';
    }

    return {
      status: database === 'connected' ? 'ok' : 'degraded',
      database,
      version: '1.0.0',
      timestamp: new Date().toISOString(),
      features: this.appConfig.features,
    };
  }
}
