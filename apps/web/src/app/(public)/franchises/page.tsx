import { HydrationBoundary, dehydrate } from '@tanstack/react-query';
import { franchiseKeys, moviesApi } from '@/features/movies/api/movies.api';
import { FranchisesListView } from '@/features/movies/components/franchises-list-view';
import { makeQueryClient } from '@/lib/query-client';

export const dynamic = 'force-dynamic';

export default async function FranchisesPage() {
  const queryClient = makeQueryClient();
  await Promise.allSettled([
    queryClient.prefetchQuery({
      queryKey: franchiseKeys.list({ page: 1, limit: 24 }),
      queryFn: () => moviesApi.getFranchises({ page: 1, limit: 24 }),
    }),
  ]);

  return (
    <HydrationBoundary state={dehydrate(queryClient)}>
      <FranchisesListView />
    </HydrationBoundary>
  );
}
