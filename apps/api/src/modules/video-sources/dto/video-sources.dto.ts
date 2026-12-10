import { ApiProperty, ApiPropertyOptional, PartialType } from '@nestjs/swagger';
import { VideoSourceType } from '@moviehub/shared';
import { Transform, Type } from 'class-transformer';
import {
  IsBoolean,
  IsEnum,
  IsInt,
  IsOptional,
  IsString,
  IsUrl,
  Max,
  MaxLength,
  Min,
  MinLength,
} from 'class-validator';

export class CreateVideoSourceDto {
  @ApiProperty({ example: 'HLS Server #1' })
  @IsString()
  @MinLength(1)
  @MaxLength(60)
  label!: string;

  @ApiProperty({ enum: [VideoSourceType.EMBED, VideoSourceType.EXTERNAL_URL] })
  @IsEnum([VideoSourceType.EMBED, VideoSourceType.EXTERNAL_URL])
  type!: VideoSourceType.EMBED | VideoSourceType.EXTERNAL_URL;

  @ApiProperty({ example: 'https://test-streams.mux.dev/x36xhzz/x36xhzz.m3u8' })
  @IsUrl({ protocols: ['http', 'https'], require_protocol: true })
  url!: string;

  @ApiPropertyOptional({ default: 0 })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(0)
  @Max(100)
  sortOrder: number = 0;

  @ApiPropertyOptional({ default: true })
  @IsOptional()
  @Transform(({ value }) => value === true || value === 'true')
  @IsBoolean()
  isActive: boolean = true;
}

export class UpdateVideoSourceDto extends PartialType(CreateVideoSourceDto) {}

export class CreateCloudflareUploadDto {
  @ApiProperty({ example: 'Cloudflare Stream HD' })
  @IsString()
  @MinLength(1)
  @MaxLength(60)
  label!: string;

  @ApiPropertyOptional({ default: 14400 })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(60)
  @Max(21600)
  maxDurationSeconds?: number;
}
