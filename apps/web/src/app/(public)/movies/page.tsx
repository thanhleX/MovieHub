import { MovieFilterQueryInput, MovieType } from '@moviehub/shared';
import { HydrationBoundary, dehydrate } from '@tanstack/react-query';
import { Suspense } from 'react';
import { Skeleton } from '@/components/ui/skeleton';
import { genreKeys, movieKeys, moviesApi } from '@/features/movies/api/movies.api';
import { MoviesCatalogView } from '@/features/movies/components/movies-catalog-view';
import { makeQueryClient } from '@/lib/query-client';

export const dynamic = 'force-dynamic';

export default async function MoviesPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const resolved = await searchParams;
  const filters: Partial<MovieFilterQueryInput> = {
    page: resolved.page ? Number(resolved.page) : 1,
    limit: 12,
    type: typeof resolved.type === 'string' ? (resolved.type as MovieType) : undefined,
    genre: typeof resolved.genre === 'string' ? resolved.genre : undefined,
    year: typeof resolved.year === 'string' ? Number(resolved.year) : undefined,
    search: typeof resolved.search === 'string' ? resolved.search : undefined,
    sort:
      typeof resolved.sort === 'string'
        ? (resolved.sort as MovieFilterQueryInput['sort'])
        : 'latest',
  };

  const queryClient = makeQueryClient();
  await Promise.allSettled([
    queryClient.prefetchQuery({
      queryKey: movieKeys.list(filters),
      queryFn: () => moviesApi.getMovies(filters),
    }),
    queryClient.prefetchQuery({
      queryKey: genreKeys.list(),
      queryFn: moviesApi.getGenres,
    }),
  ]);

  return (
    <HydrationBoundary state={dehydrate(queryClient)}>
      <Suspense fallback={<Skeleton className="container my-8 h-96" />}>
        <MoviesCatalogView initialFilters={filters} />
      </Suspense>
    </HydrationBoundary>
  );
}
