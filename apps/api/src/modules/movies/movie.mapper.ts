import { MovieType } from '@moviehub/shared';
import type { MovieSummaryDto } from '@moviehub/shared';

type MovieWithRelations = {
  id: string;
  type: string;
  title: string;
  originalTitle: string | null;
  slug: string;
  overview: string | null;
  posterUrl: string | null;
  backdropUrl: string | null;
  releaseYear: number | null;
  durationMins: number | null;
  country: string | null;
  isFeatured: boolean;
  isPublished: boolean;
  viewCount: number;
  avgRating: number;
  ratingCount: number;
  franchiseId: string | null;
  franchiseOrder: number | null;
  franchise: { id: string; name: string; slug: string } | null;
  genres: { genre: { id: string; name: string; slug: string } }[];
  createdAt: Date;
};

export function mapMovieToSummary(movie: MovieWithRelations): MovieSummaryDto {
  return {
    id: movie.id,
    type: movie.type as MovieType,
    title: movie.title,
    originalTitle: movie.originalTitle,
    slug: movie.slug,
    overview: movie.overview,
    posterUrl: movie.posterUrl,
    backdropUrl: movie.backdropUrl,
    releaseYear: movie.releaseYear,
    durationMins: movie.durationMins,
    country: movie.country,
    isFeatured: movie.isFeatured,
    isPublished: movie.isPublished,
    viewCount: movie.viewCount,
    avgRating: movie.avgRating,
    ratingCount: movie.ratingCount,
    franchiseId: movie.franchiseId,
    franchiseOrder: movie.franchiseOrder,
    franchise: movie.franchise,
    genres: movie.genres.map((mg) => mg.genre),
    createdAt: movie.createdAt.toISOString(),
  };
}
