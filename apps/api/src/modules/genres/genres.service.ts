import { HttpStatus, Injectable } from '@nestjs/common';
import { ErrorCode, GenreDto } from '@moviehub/shared';
import { AppException } from '../../common/exceptions/app.exception';
import { slugify } from '../../common/utils/slug.util';
import { PrismaService } from '../../prisma/prisma.service';
import { CreateGenreDto, UpdateGenreDto } from './dto/genres.dto';

@Injectable()
export class GenresService {
  constructor(private readonly prisma: PrismaService) {}

  async listAll(): Promise<GenreDto[]> {
    const genres = await this.prisma.genre.findMany({
      orderBy: { name: 'asc' },
      include: { _count: { select: { movies: true } } },
    });

    return genres.map((g) => ({
      id: g.id,
      name: g.name,
      slug: g.slug,
      tmdbId: g.tmdbId,
      movieCount: g._count.movies,
    }));
  }

  async create(dto: CreateGenreDto): Promise<GenreDto> {
    const slug = dto.slug?.trim() || slugify(dto.name);
    if (!slug) {
      throw new AppException(ErrorCode.VALIDATION_ERROR, 'Không thể tạo slug hợp lệ');
    }

    const genre = await this.prisma.genre.create({
      data: {
        name: dto.name.trim(),
        slug,
      },
    });

    return {
      id: genre.id,
      name: genre.name,
      slug: genre.slug,
      tmdbId: genre.tmdbId,
    };
  }

  async update(id: string, dto: UpdateGenreDto): Promise<GenreDto> {
    const existing = await this.prisma.genre.findUnique({ where: { id } });
    if (!existing) {
      throw new AppException(ErrorCode.NOT_FOUND, 'Không tìm thấy thể loại', HttpStatus.NOT_FOUND);
    }

    const nextName = dto.name?.trim();
    const nextSlug = dto.slug?.trim() || (nextName ? slugify(nextName) : undefined);

    const updated = await this.prisma.genre.update({
      where: { id },
      data: {
        ...(nextName ? { name: nextName } : {}),
        ...(nextSlug ? { slug: nextSlug } : {}),
      },
    });

    return {
      id: updated.id,
      name: updated.name,
      slug: updated.slug,
      tmdbId: updated.tmdbId,
    };
  }

  async remove(id: string): Promise<{ deleted: boolean }> {
    await this.prisma.genre.delete({ where: { id } });
    return { deleted: true };
  }
}
