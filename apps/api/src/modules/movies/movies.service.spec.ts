import { Test } from '@nestjs/testing';
import { ErrorCode, MovieType } from '@moviehub/shared';
import { PrismaService } from '../../prisma/prisma.service';
import { MOVIE_METADATA_PROVIDER } from '../../providers/movie-metadata/movie-metadata.provider.interface';
import { MoviesService } from './movies.service';

describe('MoviesService', () => {
  let moviesService: MoviesService;

  const prismaMock = {
    movie: {
      findMany: jest.fn(),
      findFirst: jest.fn(),
      findUnique: jest.fn(),
      count: jest.fn(),
      create: jest.fn(),
      update: jest.fn(),
      delete: jest.fn(),
    },
    franchise: {
      findUnique: jest.fn(),
    },
    genre: {
      count: jest.fn(),
      findFirst: jest.fn(),
      create: jest.fn(),
    },
    movieGenre: {
      deleteMany: jest.fn(),
    },
    $transaction: jest.fn(),
  };

  const metadataProviderMock = {
    search: jest.fn(),
    getMovieDetails: jest.fn(),
  };

  beforeEach(async () => {
    jest.clearAllMocks();
    const moduleRef = await Test.createTestingModule({
      providers: [
        MoviesService,
        { provide: PrismaService, useValue: prismaMock },
        { provide: MOVIE_METADATA_PROVIDER, useValue: metadataProviderMock },
      ],
    }).compile();

    moviesService = moduleRef.get(MoviesService);
  });

  it('lists published movies with pagination metadata', async () => {
    prismaMock.movie.findMany.mockResolvedValue([
      {
        id: 'mov_1',
        type: MovieType.MOVIE,
        title: 'Avengers: Endgame',
        originalTitle: 'Avengers: Endgame',
        slug: 'avengers-endgame-2019',
        overview: 'Epic finale',
        posterUrl: null,
        backdropUrl: null,
        releaseYear: 2019,
        durationMins: 181,
        country: 'US',
        isFeatured: true,
        isPublished: true,
        viewCount: 10,
        avgRating: 4.8,
        ratingCount: 5,
        franchiseId: null,
        franchiseOrder: null,
        franchise: null,
        genres: [{ genre: { id: 'g1', name: 'Hành Động', slug: 'hanh-dong' } }],
        createdAt: new Date('2026-01-01T00:00:00Z'),
      },
    ]);
    prismaMock.movie.count.mockResolvedValue(1);

    const res = await moviesService.listPublic({ page: 1, limit: 20, sort: 'latest' });

    expect(res.items).toHaveLength(1);
    expect(res.items[0].genres).toEqual([{ id: 'g1', name: 'Hành Động', slug: 'hanh-dong' }]);
    expect(res.meta.totalItems).toBe(1);
  });

  it('throws NOT_FOUND when movie slug is missing or unpublished', async () => {
    prismaMock.movie.findFirst.mockResolvedValue(null);

    await expect(moviesService.findBySlugPublic('non-existent')).rejects.toMatchObject({
      errorCode: ErrorCode.NOT_FOUND,
    });
  });

  it('validates genres exist when creating movie', async () => {
    prismaMock.genre.count.mockResolvedValue(0);

    await expect(
      moviesService.create({
        type: MovieType.MOVIE,
        title: 'Test Movie',
        genreIds: ['invalid_genre'],
      }),
    ).rejects.toMatchObject({
      errorCode: ErrorCode.VALIDATION_ERROR,
    });
  });
});
