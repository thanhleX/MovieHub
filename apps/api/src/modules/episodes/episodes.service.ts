import { HttpStatus, Injectable } from '@nestjs/common';
import {
  CloudflareVideoStatus,
  EpisodeDetailDto,
  EpisodeSummaryDto,
  ErrorCode,
  MovieType,
  VideoSourceType,
} from '@moviehub/shared';
import { randomBytes } from 'crypto';
import { AppException } from '../../common/exceptions/app.exception';
import { slugify } from '../../common/utils/slug.util';
import { PrismaService } from '../../prisma/prisma.service';
import { CreateEpisodeDto, UpdateEpisodeDto } from './dto/episodes.dto';

@Injectable()
export class EpisodesService {
  constructor(private readonly prisma: PrismaService) {}

  async listByMovie(movieId: string, seasonId?: string): Promise<EpisodeSummaryDto[]> {
    const movie = await this.prisma.movie.findUnique({
      where: { id: movieId },
      select: { id: true },
    });
    if (!movie) {
      throw new AppException(ErrorCode.NOT_FOUND, 'Không tìm thấy phim', HttpStatus.NOT_FOUND);
    }

    const episodes = await this.prisma.episode.findMany({
      where: {
        movieId,
        ...(seasonId ? { seasonId } : {}),
      },
      orderBy: [{ episodeNumber: 'asc' }, { createdAt: 'asc' }],
    });

    return episodes.map((ep) => this.mapSummary(ep));
  }

  async findBySlugsPublic(movieSlug: string, episodeSlug: string): Promise<EpisodeDetailDto> {
    const movie = await this.prisma.movie.findFirst({
      where: { slug: movieSlug, isPublished: true },
      select: {
        id: true,
        title: true,
        slug: true,
        type: true,
        posterUrl: true,
      },
    });

    if (!movie) {
      throw new AppException(ErrorCode.NOT_FOUND, 'Không tìm thấy phim', HttpStatus.NOT_FOUND);
    }

    const episode = await this.prisma.episode.findUnique({
      where: {
        movieId_slug: { movieId: movie.id, slug: episodeSlug },
      },
      include: {
        season: {
          select: { id: true, seasonNumber: true, title: true },
        },
        videoSources: {
          where: { isActive: true },
          orderBy: [{ sortOrder: 'asc' }, { createdAt: 'asc' }],
        },
      },
    });

    if (!episode) {
      throw new AppException(ErrorCode.NOT_FOUND, 'Không tìm thấy tập phim', HttpStatus.NOT_FOUND);
    }

    const siblingEpisodes = await this.prisma.episode.findMany({
      where: {
        movieId: movie.id,
        ...(episode.seasonId ? { seasonId: episode.seasonId } : {}),
      },
      orderBy: { episodeNumber: 'asc' },
    });

    return {
      ...this.mapSummary(episode),
      movie: {
        ...movie,
        type: movie.type as MovieType,
      },
      season: episode.season,
      videoSources: episode.videoSources.map((vs) => ({
        id: vs.id,
        episodeId: vs.episodeId,
        label: vs.label,
        type: vs.type as VideoSourceType,
        url: vs.url,
        playbackUrl:
          vs.url ??
          (vs.cloudflareVideoUid
            ? `https://videodelivery.net/${vs.cloudflareVideoUid}/manifest/video.m3u8`
            : null),
        cloudflareVideoUid: vs.cloudflareVideoUid,
        cloudflareStatus: vs.cloudflareStatus as CloudflareVideoStatus | null,
        isActive: vs.isActive,
        sortOrder: vs.sortOrder,
      })),
      siblingEpisodes: siblingEpisodes.map((ep) => this.mapSummary(ep)),
    };
  }

  async create(movieId: string, dto: CreateEpisodeDto): Promise<EpisodeSummaryDto> {
    const movie = await this.prisma.movie.findUnique({
      where: { id: movieId },
      select: { id: true },
    });
    if (!movie) {
      throw new AppException(ErrorCode.NOT_FOUND, 'Không tìm thấy phim', HttpStatus.NOT_FOUND);
    }

    let seasonId: string | null = null;
    if (dto.seasonId?.trim()) {
      const season = await this.prisma.season.findUnique({
        where: { id: dto.seasonId.trim() },
        select: { id: true, movieId: true },
      });
      if (!season || season.movieId !== movieId) {
        throw new AppException(
          ErrorCode.VALIDATION_ERROR,
          'Season không tồn tại hoặc không thuộc bộ phim này',
        );
      }
      seasonId = season.id;
    }

    const baseSlug =
      dto.slug?.trim() || slugify(`tap-${dto.episodeNumber}-${dto.title}`) || `ep-${dto.episodeNumber}`;
    const slug = await this.resolveUniqueSlug(movieId, baseSlug);

    const created = await this.prisma.episode.create({
      data: {
        movieId,
        seasonId,
        episodeNumber: dto.episodeNumber,
        title: dto.title.trim(),
        slug,
        description: dto.description?.trim() || null,
        thumbnailUrl: dto.thumbnailUrl?.trim() || null,
        durationMins: dto.durationMins ?? null,
      },
    });

    return this.mapSummary(created);
  }

  async update(id: string, dto: UpdateEpisodeDto): Promise<EpisodeSummaryDto> {
    const existing = await this.prisma.episode.findUnique({ where: { id } });
    if (!existing) {
      throw new AppException(ErrorCode.NOT_FOUND, 'Không tìm thấy tập phim', HttpStatus.NOT_FOUND);
    }

    if (dto.seasonId !== undefined && dto.seasonId.trim()) {
      const season = await this.prisma.season.findUnique({
        where: { id: dto.seasonId.trim() },
        select: { id: true, movieId: true },
      });
      if (!season || season.movieId !== existing.movieId) {
        throw new AppException(
          ErrorCode.VALIDATION_ERROR,
          'Season không tồn tại hoặc không thuộc bộ phim này',
        );
      }
    }

    let nextSlug: string | undefined;
    if (dto.slug?.trim() && dto.slug.trim() !== existing.slug) {
      nextSlug = await this.resolveUniqueSlug(existing.movieId, dto.slug.trim(), id);
    }

    const updated = await this.prisma.episode.update({
      where: { id },
      data: {
        ...(dto.seasonId !== undefined ? { seasonId: dto.seasonId.trim() || null } : {}),
        ...(dto.episodeNumber !== undefined ? { episodeNumber: dto.episodeNumber } : {}),
        ...(dto.title !== undefined ? { title: dto.title.trim() } : {}),
        ...(nextSlug ? { slug: nextSlug } : {}),
        ...(dto.description !== undefined ? { description: dto.description.trim() || null } : {}),
        ...(dto.thumbnailUrl !== undefined
          ? { thumbnailUrl: dto.thumbnailUrl.trim() || null }
          : {}),
        ...(dto.durationMins !== undefined ? { durationMins: dto.durationMins ?? null } : {}),
      },
    });

    return this.mapSummary(updated);
  }

  async remove(id: string): Promise<{ deleted: boolean }> {
    await this.prisma.episode.delete({ where: { id } });
    return { deleted: true };
  }

  private async resolveUniqueSlug(
    movieId: string,
    base: string,
    ignoreEpisodeId?: string,
  ): Promise<string> {
    let candidate = base;
    for (let i = 0; i < 5; i++) {
      const existing = await this.prisma.episode.findUnique({
        where: { movieId_slug: { movieId, slug: candidate } },
        select: { id: true },
      });
      if (!existing || existing.id === ignoreEpisodeId) {
        return candidate;
      }
      candidate = `${base}-${randomBytes(2).toString('hex')}`;
    }
    return `${base}-${Date.now()}`;
  }

  private mapSummary(ep: {
    id: string;
    movieId: string;
    seasonId: string | null;
    episodeNumber: number;
    title: string;
    slug: string;
    description: string | null;
    thumbnailUrl: string | null;
    durationMins: number | null;
  }): EpisodeSummaryDto {
    return {
      id: ep.id,
      movieId: ep.movieId,
      seasonId: ep.seasonId,
      episodeNumber: ep.episodeNumber,
      title: ep.title,
      slug: ep.slug,
      description: ep.description,
      thumbnailUrl: ep.thumbnailUrl,
      durationMins: ep.durationMins,
    };
  }
}
