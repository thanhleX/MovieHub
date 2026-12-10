import { HydrationBoundary, dehydrate } from '@tanstack/react-query';
import {
  franchiseKeys,
  genreKeys,
  movieKeys,
  moviesApi,
} from '@/features/movies/api/movies.api';
import { HomePageView } from '@/features/movies/components/home-page-view';
import { makeQueryClient } from '@/lib/query-client';

export const dynamic = 'force-dynamic';

export default async function HomePage() {
  const queryClient = makeQueryClient();

  await Promise.allSettled([
    queryClient.prefetchQuery({
      queryKey: movieKeys.featured(4),
      queryFn: () => moviesApi.getFeatured(4),
    }),
    queryClient.prefetchQuery({
      queryKey: movieKeys.list({ page: 1, limit: 6, sort: 'latest' }),
      queryFn: () => moviesApi.getMovies({ page: 1, limit: 6, sort: 'latest' }),
    }),
    queryClient.prefetchQuery({
      queryKey: genreKeys.list(),
      queryFn: moviesApi.getGenres,
    }),
    queryClient.prefetchQuery({
      queryKey: franchiseKeys.list({ page: 1, limit: 6 }),
      queryFn: () => moviesApi.getFranchises({ page: 1, limit: 6 }),
    }),
  ]);

  return (
    <HydrationBoundary state={dehydrate(queryClient)}>
      <HomePageView />
    </HydrationBoundary>
  );
}
