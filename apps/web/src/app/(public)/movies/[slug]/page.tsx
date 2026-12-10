import { HydrationBoundary, dehydrate } from '@tanstack/react-query';
import { movieKeys, moviesApi } from '@/features/movies/api/movies.api';
import { MovieDetailView } from '@/features/movies/components/movie-detail-view';
import { makeQueryClient } from '@/lib/query-client';

export const dynamic = 'force-dynamic';

export default async function MovieDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const queryClient = makeQueryClient();

  await Promise.allSettled([
    queryClient.prefetchQuery({
      queryKey: movieKeys.detail(slug),
      queryFn: () => moviesApi.getMovieBySlug(slug),
    }),
  ]);

  return (
    <HydrationBoundary state={dehydrate(queryClient)}>
      <MovieDetailView slug={slug} />
    </HydrationBoundary>
  );
}
