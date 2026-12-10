import { HttpStatus, Inject, Injectable } from '@nestjs/common';
import { Prisma } from '@prisma/client';
import {
  ErrorCode,
  MovieCastMember,
  MovieDetailDto,
  MovieSummaryDto,
  MovieType,
} from '@moviehub/shared';
import { randomBytes } from 'crypto';
import { AppException } from '../../common/exceptions/app.exception';
import { buildPaginationMeta, getPaginationSkipTake } from '../../common/pagination/pagination.helper';
import { slugify } from '../../common/utils/slug.util';
import { PrismaService } from '../../prisma/prisma.service';
import {
  MOVIE_METADATA_PROVIDER,
  MovieMetadataProvider,
} from '../../providers/movie-metadata/movie-metadata.provider.interface';
import {
  AdminMovieFilterQueryDto,
  CreateMovieDto,
  ImportTmdbMovieDto,
  MovieFilterQueryDto,
  TmdbSearchQueryDto,
  UpdateMovieDto,
} from './dto/movies.dto';
import { mapMovieToSummary } from './movie.mapper';

const summaryInclude = {
  franchise: { select: { id: true, name: true, slug: true } },
  genres: { include: { genre: { select: { id: true, name: true, slug: true } } } },
} satisfies Prisma.MovieInclude;

@Injectable()
export class MoviesService {
  constructor(
    private readonly prisma: PrismaService,
    @Inject(MOVIE_METADATA_PROVIDER)
    private readonly metadataProvider: MovieMetadataProvider,
  ) {}

  async searchTmdb(query: TmdbSearchQueryDto) {
    return this.metadataProvider.search(query.query.trim(), query.type);
  }

  async importFromTmdb(dto: ImportTmdbMovieDto): Promise<MovieDetailDto> {
    const existingByTmdb = await this.prisma.movie.findUnique({
      where: { tmdbId: dto.tmdbId },
      select: { id: true, title: true },
    });
    if (existingByTmdb) {
      throw new AppException(
        ErrorCode.CONFLICT,
        `Phim "${existingByTmdb.title}" đã được import từ TMDB trước đó`,
        HttpStatus.CONFLICT,
      );
    }

    if (dto.franchiseId) {
      await this.ensureFranchiseExists(dto.franchiseId);
    }

    const metadata = await this.metadataProvider.getMovieDetails(dto.tmdbId, dto.mediaType);
    const genreIds: string[] = [];

    for (const g of metadata.genres) {
      const slug = slugify(g.name) || `tmdb-genre-${g.tmdbId}`;
      const existingGenre = await this.prisma.genre.findFirst({
        where: { OR: [{ tmdbId: g.tmdbId }, { slug }] },
        select: { id: true },
      });

      if (existingGenre) {
        genreIds.push(existingGenre.id);
      } else {
        const createdGenre = await this.prisma.genre.create({
          data: { name: g.name, slug, tmdbId: g.tmdbId },
          select: { id: true },
        });
        genreIds.push(createdGenre.id);
      }
    }

    const baseSlug = slugify(
      metadata.releaseYear ? `${metadata.title}-${metadata.releaseYear}` : metadata.title,
    );
    const slug = await this.resolveUniqueSlug(baseSlug);
    const movieType = dto.mediaType === 'tv' ? MovieType.SERIES : MovieType.MOVIE;

    const created = await this.prisma.movie.create({
      data: {
        tmdbId: metadata.tmdbId,
        type: movieType,
        title: metadata.title,
        originalTitle: metadata.originalTitle ?? null,
        slug,
        overview: metadata.overview ?? null,
        posterUrl: metadata.posterUrl ?? null,
        backdropUrl: metadata.backdropUrl ?? null,
        trailerUrl: metadata.trailerUrl ?? null,
        releaseYear: metadata.releaseYear ?? null,
        durationMins: metadata.durationMins ?? null,
        country: metadata.country ?? null,
        cast: metadata.cast as unknown as Prisma.InputJsonValue,
        franchiseId: dto.franchiseId?.trim() || null,
        franchiseOrder: dto.franchiseOrder ?? null,
        isFeatured: dto.isFeatured ?? false,
        isPublished: dto.isPublished ?? true,
        ...(genreIds.length > 0
          ? { genres: { create: genreIds.map((genreId) => ({ genreId })) } }
          : {}),
        ...(movieType === MovieType.MOVIE
          ? {
              episodes: {
                create: {
                  episodeNumber: 1,
                  title: 'Full Movie',
                  slug: 'full-movie',
                  durationMins: metadata.durationMins ?? null,
                },
              },
            }
          : {}),
      },
      include: {
        ...summaryInclude,
        seasons: { include: { episodes: true } },
        episodes: true,
      },
    });

    return this.mapDetail(created);
  }

  async listPublic(query: MovieFilterQueryDto) {
    return this.queryMovies({ isPublished: true }, query);
  }

  async listAdmin(query: AdminMovieFilterQueryDto) {
    const baseWhere: Prisma.MovieWhereInput =
      query.isPublished !== undefined ? { isPublished: query.isPublished } : {};
    return this.queryMovies(baseWhere, query);
  }

  async listFeatured(limit = 6): Promise<MovieSummaryDto[]> {
    const safeLimit = Math.min(20, Math.max(1, limit));
    const movies = await this.prisma.movie.findMany({
      where: { isPublished: true, isFeatured: true },
      take: safeLimit,
      orderBy: [{ createdAt: 'desc' }],
      include: summaryInclude,
    });
    return movies.map(mapMovieToSummary);
  }

  async findBySlugPublic(slug: string): Promise<MovieDetailDto> {
    const movie = await this.prisma.movie.findFirst({
      where: { slug, isPublished: true },
      include: {
        ...summaryInclude,
        seasons: {
          orderBy: { seasonNumber: 'asc' },
          include: {
            episodes: {
              orderBy: { episodeNumber: 'asc' },
            },
          },
        },
        episodes: {
          orderBy: { episodeNumber: 'asc' },
        },
      },
    });

    if (!movie) {
      throw new AppException(ErrorCode.NOT_FOUND, 'Không tìm thấy phim', HttpStatus.NOT_FOUND);
    }

    await this.prisma.movie.update({
      where: { id: movie.id },
      data: { viewCount: { increment: 1 } },
    });

    return this.mapDetail(movie);
  }

  async findByIdAdmin(id: string): Promise<MovieDetailDto> {
    const movie = await this.prisma.movie.findUnique({
      where: { id },
      include: {
        ...summaryInclude,
        seasons: {
          orderBy: { seasonNumber: 'asc' },
          include: {
            episodes: {
              orderBy: { episodeNumber: 'asc' },
            },
          },
        },
        episodes: {
          orderBy: { episodeNumber: 'asc' },
        },
      },
    });

    if (!movie) {
      throw new AppException(ErrorCode.NOT_FOUND, 'Không tìm thấy phim', HttpStatus.NOT_FOUND);
    }

    return this.mapDetail(movie);
  }

  async create(dto: CreateMovieDto): Promise<MovieDetailDto> {
    if (dto.franchiseId) {
      await this.ensureFranchiseExists(dto.franchiseId);
    }
    const genreIds = dto.genreIds ?? [];
    if (genreIds.length > 0) {
      await this.ensureGenresExist(genreIds);
    }

    const slug = await this.resolveUniqueSlug(dto.slug?.trim() || slugify(dto.title));

    const created = await this.prisma.movie.create({
      data: {
        type: dto.type,
        title: dto.title.trim(),
        originalTitle: dto.originalTitle?.trim() || null,
        slug,
        overview: dto.overview?.trim() || null,
        posterUrl: dto.posterUrl?.trim() || null,
        backdropUrl: dto.backdropUrl?.trim() || null,
        trailerUrl: dto.trailerUrl?.trim() || null,
        releaseYear: dto.releaseYear ?? null,
        durationMins: dto.durationMins ?? null,
        country: dto.country?.trim() || null,
        franchiseId: dto.franchiseId?.trim() || null,
        franchiseOrder: dto.franchiseOrder ?? null,
        isFeatured: dto.isFeatured ?? false,
        isPublished: dto.isPublished ?? true,
        ...(genreIds.length > 0
          ? {
              genres: {
                create: genreIds.map((genreId) => ({ genreId })),
              },
            }
          : {}),
      },
      include: {
        ...summaryInclude,
        seasons: { include: { episodes: true } },
        episodes: true,
      },
    });

    return this.mapDetail(created);
  }

  async update(id: string, dto: UpdateMovieDto): Promise<MovieDetailDto> {
    const existing = await this.prisma.movie.findUnique({ where: { id } });
    if (!existing) {
      throw new AppException(ErrorCode.NOT_FOUND, 'Không tìm thấy phim', HttpStatus.NOT_FOUND);
    }

    if (dto.franchiseId) {
      await this.ensureFranchiseExists(dto.franchiseId);
    }
    if (dto.genreIds !== undefined && dto.genreIds.length > 0) {
      await this.ensureGenresExist(dto.genreIds);
    }

    let nextSlug: string | undefined;
    if (dto.slug?.trim() && dto.slug.trim() !== existing.slug) {
      nextSlug = await this.resolveUniqueSlug(dto.slug.trim(), id);
    }

    const updated = await this.prisma.$transaction(async (tx) => {
      if (dto.genreIds !== undefined) {
        await tx.movieGenre.deleteMany({ where: { movieId: id } });
      }

      return tx.movie.update({
        where: { id },
        data: {
          ...(dto.type !== undefined ? { type: dto.type } : {}),
          ...(dto.title !== undefined ? { title: dto.title.trim() } : {}),
          ...(dto.originalTitle !== undefined
            ? { originalTitle: dto.originalTitle.trim() || null }
            : {}),
          ...(nextSlug ? { slug: nextSlug } : {}),
          ...(dto.overview !== undefined ? { overview: dto.overview.trim() || null } : {}),
          ...(dto.posterUrl !== undefined ? { posterUrl: dto.posterUrl.trim() || null } : {}),
          ...(dto.backdropUrl !== undefined
            ? { backdropUrl: dto.backdropUrl.trim() || null }
            : {}),
          ...(dto.trailerUrl !== undefined ? { trailerUrl: dto.trailerUrl.trim() || null } : {}),
          ...(dto.releaseYear !== undefined ? { releaseYear: dto.releaseYear ?? null } : {}),
          ...(dto.durationMins !== undefined ? { durationMins: dto.durationMins ?? null } : {}),
          ...(dto.country !== undefined ? { country: dto.country.trim() || null } : {}),
          ...(dto.franchiseId !== undefined
            ? { franchiseId: dto.franchiseId.trim() || null }
            : {}),
          ...(dto.franchiseOrder !== undefined
            ? { franchiseOrder: dto.franchiseOrder ?? null }
            : {}),
          ...(dto.isFeatured !== undefined ? { isFeatured: dto.isFeatured } : {}),
          ...(dto.isPublished !== undefined ? { isPublished: dto.isPublished } : {}),
          ...(dto.genreIds !== undefined && dto.genreIds.length > 0
            ? {
                genres: {
                  create: dto.genreIds.map((genreId) => ({ genreId })),
                },
              }
            : {}),
        },
        include: {
          ...summaryInclude,
          seasons: {
            orderBy: { seasonNumber: 'asc' },
            include: { episodes: { orderBy: { episodeNumber: 'asc' } } },
          },
          episodes: { orderBy: { episodeNumber: 'asc' } },
        },
      });
    });

    return this.mapDetail(updated);
  }

  async remove(id: string): Promise<{ deleted: boolean }> {
    await this.prisma.movie.delete({ where: { id } });
    return { deleted: true };
  }

  private async queryMovies(baseWhere: Prisma.MovieWhereInput, query: MovieFilterQueryDto) {
    const { skip, take, page, limit } = getPaginationSkipTake(query.page, query.limit);

    const where: Prisma.MovieWhereInput = {
      ...baseWhere,
      ...(query.type ? { type: query.type } : {}),
      ...(query.year ? { releaseYear: query.year } : {}),
      ...(query.franchiseId ? { franchiseId: query.franchiseId } : {}),
      ...(query.featured !== undefined ? { isFeatured: query.featured } : {}),
      ...(query.genre
        ? {
            genres: {
              some: {
                genre: {
                  OR: [{ slug: query.genre }, { id: query.genre }],
                },
              },
            },
          }
        : {}),
      ...(query.search
        ? {
            OR: [
              { title: { contains: query.search, mode: 'insensitive' } },
              { originalTitle: { contains: query.search, mode: 'insensitive' } },
            ],
          }
        : {}),
    };

    const orderBy = this.resolveOrderBy(query.sort);

    const [movies, total] = await Promise.all([
      this.prisma.movie.findMany({
        where,
        skip,
        take,
        orderBy,
        include: summaryInclude,
      }),
      this.prisma.movie.count({ where }),
    ]);

    return {
      items: movies.map(mapMovieToSummary),
      meta: buildPaginationMeta(page, limit, total),
    };
  }

  private resolveOrderBy(
    sort: MovieFilterQueryDto['sort'],
  ): Prisma.MovieOrderByWithRelationInput[] {
    switch (sort) {
      case 'popular':
        return [{ viewCount: 'desc' }, { createdAt: 'desc' }];
      case 'rating':
        return [{ avgRating: 'desc' }, { ratingCount: 'desc' }, { createdAt: 'desc' }];
      case 'year':
        return [{ releaseYear: 'desc' }, { createdAt: 'desc' }];
      default:
        return [{ createdAt: 'desc' }];
    }
  }

  private async resolveUniqueSlug(base: string, ignoreMovieId?: string): Promise<string> {
    const cleanBase = base || `movie-${randomBytes(3).toString('hex')}`;
    let candidate = cleanBase;
    for (let i = 0; i < 5; i++) {
      const existing = await this.prisma.movie.findUnique({
        where: { slug: candidate },
        select: { id: true },
      });
      if (!existing || existing.id === ignoreMovieId) {
        return candidate;
      }
      candidate = `${cleanBase}-${randomBytes(2).toString('hex')}`;
    }
    return `${cleanBase}-${Date.now()}`;
  }

  private async ensureFranchiseExists(franchiseId: string) {
    const exists = await this.prisma.franchise.findUnique({
      where: { id: franchiseId },
      select: { id: true },
    });
    if (!exists) {
      throw new AppException(ErrorCode.NOT_FOUND, 'Franchise không tồn tại', HttpStatus.NOT_FOUND);
    }
  }

  private async ensureGenresExist(genreIds: string[]) {
    const count = await this.prisma.genre.count({
      where: { id: { in: genreIds } },
    });
    if (count !== genreIds.length) {
      throw new AppException(
        ErrorCode.VALIDATION_ERROR,
        'Một hoặc nhiều thể loại không tồn tại',
      );
    }
  }

  private mapDetail(
    movie: Prisma.MovieGetPayload<{
      include: {
        franchise: { select: { id: true; name: true; slug: true } };
        genres: { include: { genre: { select: { id: true; name: true; slug: true } } } };
        seasons: { include: { episodes: true } };
        episodes: true;
      };
    }>,
  ): MovieDetailDto {
    const summary = mapMovieToSummary(movie);
    return {
      ...summary,
      tmdbId: movie.tmdbId,
      trailerUrl: movie.trailerUrl,
      cast: Array.isArray(movie.cast) ? (movie.cast as unknown as MovieCastMember[]) : null,
      seasons: movie.seasons.map((s) => ({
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
      })),
      episodes: movie.episodes.map((ep) => ({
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
    };
  }
}
