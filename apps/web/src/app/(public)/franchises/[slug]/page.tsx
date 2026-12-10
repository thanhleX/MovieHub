import { HydrationBoundary, dehydrate } from '@tanstack/react-query';
import { franchiseKeys, moviesApi } from '@/features/movies/api/movies.api';
import { FranchiseDetailView } from '@/features/movies/components/franchise-detail-view';
import { makeQueryClient } from '@/lib/query-client';

export const dynamic = 'force-dynamic';

export default async function FranchiseDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const queryClient = makeQueryClient();
  await Promise.allSettled([
    queryClient.prefetchQuery({
      queryKey: franchiseKeys.detail(slug),
      queryFn: () => moviesApi.getFranchiseBySlug(slug),
    }),
  ]);

  return (
    <HydrationBoundary state={dehydrate(queryClient)}>
      <FranchiseDetailView slug={slug} />
    </HydrationBoundary>
  );
}
