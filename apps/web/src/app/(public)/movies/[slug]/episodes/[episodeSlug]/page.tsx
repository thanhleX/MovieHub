import { HydrationBoundary, dehydrate } from '@tanstack/react-query';
import { movieKeys, moviesApi } from '@/features/movies/api/movies.api';
import { EpisodeDetailView } from '@/features/movies/components/episode-detail-view';
import { makeQueryClient } from '@/lib/query-client';

export const dynamic = 'force-dynamic';

export default async function EpisodeDetailPage({
  params,
}: {
  params: Promise<{ slug: string; episodeSlug: string }>;
}) {
  const { slug, episodeSlug } = await params;
  const queryClient = makeQueryClient();

  await Promise.allSettled([
    queryClient.prefetchQuery({
      queryKey: movieKeys.episode(slug, episodeSlug),
      queryFn: () => moviesApi.getEpisodeBySlugs(slug, episodeSlug),
    }),
  ]);

  return (
    <HydrationBoundary state={dehydrate(queryClient)}>
      <EpisodeDetailView movieSlug={slug} episodeSlug={episodeSlug} />
    </HydrationBoundary>
  );
}
