import { HttpStatus, Injectable } from '@nestjs/common';
import { ErrorCode, SeasonWithEpisodesDto } from '@moviehub/shared';
import { AppException } from '../../common/exceptions/app.exception';
import { PrismaService } from '../../prisma/prisma.service';
import { CreateSeasonDto, UpdateSeasonDto } from './dto/seasons.dto';

@Injectable()
export class SeasonsService {
  constructor(private readonly prisma: PrismaService) {}

  async listByMovie(movieId: string): Promise<SeasonWithEpisodesDto[]> {
    await this.ensureMovieExists(movieId);

    const seasons = await this.prisma.season.findMany({
      where: { movieId },
      orderBy: { seasonNumber: 'asc' },
      include: {
        episodes: { orderBy: { episodeNumber: 'asc' } },
      },
    });

    return seasons.map((s) => ({
      id: s.id,
      movieId: s.movieId,
      seasonNumber: s.seasonNumber,
      title: s.title,
      overview: s.overview,
      posterUrl: s.posterUrl,
      releaseYear: s.releaseYear,
      episodes: s.episodes.map((ep) => ({
        id: ep.id,
        movieId: ep.movieId,
        seasonId: ep.seasonId,
        episodeNumber: ep.episodeNumber,
        title: ep.title,
        slug: ep.slug,
        description: ep.description,
        thumbnailUrl: ep.thumbnailUrl,
        durationMins: ep.durationMins,
      })),
    }));
  }

  async create(movieId: string, dto: CreateSeasonDto) {
    await this.ensureMovieExists(movieId);

    return this.prisma.season.create({
      data: {
        movieId,
        seasonNumber: dto.seasonNumber,
        title: dto.title.trim(),
        overview: dto.overview?.trim() || null,
        posterUrl: dto.posterUrl?.trim() || null,
        releaseYear: dto.releaseYear ?? null,
      },
    });
  }

  async update(id: string, dto: UpdateSeasonDto) {
    const existing = await this.prisma.season.findUnique({ where: { id } });
    if (!existing) {
      throw new AppException(ErrorCode.NOT_FOUND, 'Không tìm thấy season', HttpStatus.NOT_FOUND);
    }

    return this.prisma.season.update({
      where: { id },
      data: {
        ...(dto.seasonNumber !== undefined ? { seasonNumber: dto.seasonNumber } : {}),
        ...(dto.title !== undefined ? { title: dto.title.trim() } : {}),
        ...(dto.overview !== undefined ? { overview: dto.overview.trim() || null } : {}),
        ...(dto.posterUrl !== undefined ? { posterUrl: dto.posterUrl.trim() || null } : {}),
        ...(dto.releaseYear !== undefined ? { releaseYear: dto.releaseYear ?? null } : {}),
      },
    });
  }

  async remove(id: string): Promise<{ deleted: boolean }> {
    await this.prisma.season.delete({ where: { id } });
    return { deleted: true };
  }

  private async ensureMovieExists(movieId: string) {
    const exists = await this.prisma.movie.findUnique({
      where: { id: movieId },
      select: { id: true },
    });
    if (!exists) {
      throw new AppException(ErrorCode.NOT_FOUND, 'Không tìm thấy phim', HttpStatus.NOT_FOUND);
    }
  }
}
