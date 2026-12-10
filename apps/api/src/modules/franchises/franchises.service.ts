import { HttpStatus, Injectable } from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { ErrorCode, FranchiseDetailDto, FranchiseSummaryDto } from '@moviehub/shared';
import { AppException } from '../../common/exceptions/app.exception';
import { buildPaginationMeta, getPaginationSkipTake } from '../../common/pagination/pagination.helper';
import { slugify } from '../../common/utils/slug.util';
import { PrismaService } from '../../prisma/prisma.service';
import { mapMovieToSummary } from '../movies/movie.mapper';
import { CreateFranchiseDto, FranchisesQueryDto, UpdateFranchiseDto } from './dto/franchises.dto';

@Injectable()
export class FranchisesService {
  constructor(private readonly prisma: PrismaService) {}

  async list(query: FranchisesQueryDto) {
    const { skip, take, page, limit } = getPaginationSkipTake(query.page, query.limit);
    const where: Prisma.FranchiseWhereInput = query.search
      ? {
          OR: [
            { name: { contains: query.search, mode: 'insensitive' } },
            { description: { contains: query.search, mode: 'insensitive' } },
          ],
        }
      : {};

    const [items, total] = await Promise.all([
      this.prisma.franchise.findMany({
        where,
        skip,
        take,
        orderBy: { name: 'asc' },
        include: { _count: { select: { movies: true } } },
      }),
      this.prisma.franchise.count({ where }),
    ]);

    const mapped: FranchiseSummaryDto[] = items.map((item) => ({
      id: item.id,
      name: item.name,
      slug: item.slug,
      description: item.description,
      posterUrl: item.posterUrl,
      bannerUrl: item.bannerUrl,
      movieCount: item._count.movies,
    }));

    return {
      items: mapped,
      meta: buildPaginationMeta(page, limit, total),
    };
  }

  async findBySlug(slug: string): Promise<FranchiseDetailDto> {
    const franchise = await this.prisma.franchise.findUnique({
      where: { slug },
      include: {
        movies: {
          where: { isPublished: true },
          orderBy: [{ franchiseOrder: 'asc' }, { releaseYear: 'asc' }, { createdAt: 'asc' }],
          include: {
            franchise: { select: { id: true, name: true, slug: true } },
            genres: { include: { genre: { select: { id: true, name: true, slug: true } } } },
          },
        },
      },
    });

    if (!franchise) {
      throw new AppException(ErrorCode.NOT_FOUND, 'Không tìm thấy franchise', HttpStatus.NOT_FOUND);
    }

    return {
      id: franchise.id,
      name: franchise.name,
      slug: franchise.slug,
      description: franchise.description,
      posterUrl: franchise.posterUrl,
      bannerUrl: franchise.bannerUrl,
      movieCount: franchise.movies.length,
      movies: franchise.movies.map(mapMovieToSummary),
    };
  }

  async create(dto: CreateFranchiseDto): Promise<FranchiseSummaryDto> {
    const slug = dto.slug?.trim() || slugify(dto.name);
    if (!slug) {
      throw new AppException(ErrorCode.VALIDATION_ERROR, 'Không thể tạo slug hợp lệ');
    }

    const created = await this.prisma.franchise.create({
      data: {
        name: dto.name.trim(),
        slug,
        description: dto.description?.trim() || null,
        posterUrl: dto.posterUrl?.trim() || null,
        bannerUrl: dto.bannerUrl?.trim() || null,
      },
    });

    return {
      id: created.id,
      name: created.name,
      slug: created.slug,
      description: created.description,
      posterUrl: created.posterUrl,
      bannerUrl: created.bannerUrl,
      movieCount: 0,
    };
  }

  async update(id: string, dto: UpdateFranchiseDto): Promise<FranchiseSummaryDto> {
    const existing = await this.prisma.franchise.findUnique({ where: { id } });
    if (!existing) {
      throw new AppException(ErrorCode.NOT_FOUND, 'Không tìm thấy franchise', HttpStatus.NOT_FOUND);
    }

    const nextName = dto.name?.trim();
    const nextSlug = dto.slug?.trim() || (nextName ? slugify(nextName) : undefined);

    const updated = await this.prisma.franchise.update({
      where: { id },
      data: {
        ...(nextName ? { name: nextName } : {}),
        ...(nextSlug ? { slug: nextSlug } : {}),
        ...(dto.description !== undefined ? { description: dto.description.trim() || null } : {}),
        ...(dto.posterUrl !== undefined ? { posterUrl: dto.posterUrl.trim() || null } : {}),
        ...(dto.bannerUrl !== undefined ? { bannerUrl: dto.bannerUrl.trim() || null } : {}),
      },
    });

    return {
      id: updated.id,
      name: updated.name,
      slug: updated.slug,
      description: updated.description,
      posterUrl: updated.posterUrl,
      bannerUrl: updated.bannerUrl,
    };
  }

  async remove(id: string): Promise<{ deleted: boolean }> {
    await this.prisma.franchise.delete({ where: { id } });
    return { deleted: true };
  }
}
