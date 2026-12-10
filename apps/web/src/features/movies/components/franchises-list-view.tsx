'use client';

import { Layers } from 'lucide-react';
import Link from 'next/link';
import { Badge } from '@/components/ui/badge';
import { Card, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { useFranchisesQuery } from '../hooks/use-movies';

export function FranchisesListView() {
  const { data, isLoading, isError } = useFranchisesQuery({ page: 1, limit: 24 });

  return (
    <div className="container space-y-6 py-8">
      <div className="space-y-2">
        <h1 className="text-3xl font-bold tracking-tight">Vũ trụ phim (Franchise)</h1>
        <p className="text-sm text-muted-foreground">
          Nhóm các phim lẻ, series và special thuộc cùng một vũ trụ điện ảnh theo thứ tự xem.
        </p>
      </div>

      {isLoading ? (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 3 }).map((_, i) => (
            <Skeleton key={i} className="h-40 w-full rounded-xl" />
          ))}
        </div>
      ) : isError ? (
        <div className="rounded-lg border border-destructive/30 bg-destructive/10 p-6 text-center text-sm text-destructive">
          Không thể tải danh sách franchise.
        </div>
      ) : !data || data.items.length === 0 ? (
        <div className="rounded-lg border border-dashed py-12 text-center text-sm text-muted-foreground">
          Chưa có franchise nào được tạo.
        </div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {data.items.map((franchise) => (
            <Link key={franchise.id} href={`/franchises/${franchise.slug}`} className="group">
              <Card className="h-full transition-colors group-hover:border-primary">
                <CardHeader>
                  <div className="flex items-center justify-between gap-2">
                    <Layers className="h-5 w-5 text-primary" />
                    <Badge variant="secondary">{franchise.movieCount ?? 0} phim</Badge>
                  </div>
                  <CardTitle className="group-hover:text-primary">{franchise.name}</CardTitle>
                  <CardDescription className="line-clamp-2">
                    {franchise.description || 'Khám phá toàn bộ tác phẩm trong vũ trụ này.'}
                  </CardDescription>
                </CardHeader>
              </Card>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
