'use client';

import Link from 'next/link';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { useFranchiseDetailQuery } from '../hooks/use-movies';
import { MovieCard } from './movie-card';

export function FranchiseDetailView({ slug }: { slug: string }) {
  const { data: franchise, isLoading, isError } = useFranchiseDetailQuery(slug);

  if (isLoading) {
    return (
      <div className="container space-y-6 py-8">
        <Skeleton className="h-36 w-full rounded-xl" />
        <Skeleton className="h-64 w-full rounded-xl" />
      </div>
    );
  }

  if (isError || !franchise) {
    return (
      <div className="container py-16 text-center">
        <Card className="mx-auto max-w-md">
          <CardHeader>
            <CardTitle>Không tìm thấy Franchise</CardTitle>
          </CardHeader>
          <CardContent>
            <Button asChild>
              <Link href="/franchises">Danh sách Franchise</Link>
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="container space-y-8 py-8">
      <Card>
        <CardHeader>
          <div className="flex flex-wrap items-center gap-2">
            <Badge>Franchise / Universe</Badge>
            <Badge variant="secondary">{franchise.movies.length} tác phẩm</Badge>
          </div>
          <CardTitle className="text-3xl">{franchise.name}</CardTitle>
          <CardDescription className="max-w-3xl text-base">
            {franchise.description || 'Tuyển tập các tác phẩm thuộc cùng vũ trụ phim.'}
          </CardDescription>
        </CardHeader>
      </Card>

      {franchise.movies.length === 0 ? (
        <div className="rounded-lg border border-dashed py-12 text-center text-sm text-muted-foreground">
          Chưa có phim nào được gắn vào franchise này.
        </div>
      ) : (
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6">
          {franchise.movies.map((movie) => (
            <MovieCard key={movie.id} movie={movie} />
          ))}
        </div>
      )}
    </div>
  );
}
