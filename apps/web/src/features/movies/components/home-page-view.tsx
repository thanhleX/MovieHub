'use client';

import { ArrowRight, Layers, Play } from 'lucide-react';
import Link from 'next/link';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import {
  useFeaturedMoviesQuery,
  useFranchisesQuery,
  useGenresQuery,
  useMoviesQuery,
} from '../hooks/use-movies';
import { MovieCard } from './movie-card';

export function HomePageView() {
  const featuredQuery = useFeaturedMoviesQuery(4);
  const latestMoviesQuery = useMoviesQuery({ page: 1, limit: 6, sort: 'latest' });
  const genresQuery = useGenresQuery();
  const franchisesQuery = useFranchisesQuery({ page: 1, limit: 6 });

  const heroMovie = featuredQuery.data?.[0];

  return (
    <div className="container space-y-10 py-8">
      {/* Hero */}
      {featuredQuery.isLoading ? (
        <Skeleton className="h-64 w-full rounded-2xl" />
      ) : heroMovie ? (
        <section className="relative overflow-hidden rounded-2xl border bg-gradient-to-r from-zinc-950 via-zinc-900 to-zinc-800 p-8 text-zinc-50">
          <div className="max-w-2xl space-y-4">
            <div className="flex flex-wrap items-center gap-2">
              <Badge>Nổi bật</Badge>
              {heroMovie.franchise ? (
                <Badge variant="secondary">{heroMovie.franchise.name}</Badge>
              ) : null}
            </div>
            <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">{heroMovie.title}</h1>
            <p className="line-clamp-3 text-sm text-zinc-300">
              {heroMovie.overview || 'Khám phá bộ phim nổi bật cùng thảo luận cộng đồng trên MovieHub.'}
            </p>
            <div className="flex flex-wrap gap-3 pt-1">
              <Button asChild>
                <Link href={`/movies/${heroMovie.slug}`}>
                  <Play className="h-4 w-4" />
                  Xem chi tiết
                </Link>
              </Button>
              <Button variant="outline" className="border-zinc-600 bg-transparent text-white hover:bg-zinc-800" asChild>
                <Link href="/movies">Khám phá kho phim</Link>
              </Button>
            </div>
          </div>
        </section>
      ) : (
        <section className="rounded-2xl border bg-card p-8">
          <h1 className="text-3xl font-bold tracking-tight">MovieHub</h1>
          <p className="mt-2 text-muted-foreground">
            Website xem phim kết hợp diễn đàn VOZ-style và Messenger realtime.
          </p>
        </section>
      )}

      {/* Thể loại nhanh */}
      {genresQuery.data && genresQuery.data.length > 0 ? (
        <section className="flex flex-wrap items-center gap-2">
          <span className="mr-2 text-sm font-medium text-muted-foreground">Thể loại:</span>
          {genresQuery.data.map((genre) => (
            <Link key={genre.id} href={`/movies?genre=${genre.slug}`}>
              <Badge variant="outline" className="px-3 py-1 hover:border-primary">
                {genre.name}
              </Badge>
            </Link>
          ))}
        </section>
      ) : null}

      {/* Phim mới cập nhật */}
      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-2xl font-bold tracking-tight">Phim &amp; Series mới cập nhật</h2>
          <Button variant="ghost" size="sm" asChild>
            <Link href="/movies">
              Xem tất cả <ArrowRight className="h-4 w-4" />
            </Link>
          </Button>
        </div>

        {latestMoviesQuery.isLoading ? (
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6">
            {Array.from({ length: 6 }).map((_, i) => (
              <Skeleton key={i} className="aspect-[2/3] w-full rounded-xl" />
            ))}
          </div>
        ) : latestMoviesQuery.data && latestMoviesQuery.data.items.length > 0 ? (
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6">
            {latestMoviesQuery.data.items.map((movie) => (
              <MovieCard key={movie.id} movie={movie} />
            ))}
          </div>
        ) : (
          <p className="text-sm text-muted-foreground">Chưa có phim nào được xuất bản.</p>
        )}
      </section>

      {/* Vũ trụ Franchise */}
      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-2xl font-bold tracking-tight">Vũ trụ điện ảnh (Franchise)</h2>
          <Button variant="ghost" size="sm" asChild>
            <Link href="/franchises">
              Xem tất cả <ArrowRight className="h-4 w-4" />
            </Link>
          </Button>
        </div>

        {franchisesQuery.isLoading ? (
          <div className="grid gap-4 md:grid-cols-3">
            {Array.from({ length: 3 }).map((_, i) => (
              <Skeleton key={i} className="h-32 w-full rounded-xl" />
            ))}
          </div>
        ) : franchisesQuery.data && franchisesQuery.data.items.length > 0 ? (
          <div className="grid gap-4 md:grid-cols-3">
            {franchisesQuery.data.items.map((f) => (
              <Link key={f.id} href={`/franchises/${f.slug}`} className="group">
                <Card className="h-full transition-colors group-hover:border-primary">
                  <CardHeader>
                    <div className="flex items-center justify-between">
                      <Layers className="h-5 w-5 text-primary" />
                      <Badge variant="secondary">{f.movieCount ?? 0} phim</Badge>
                    </div>
                    <CardTitle className="group-hover:text-primary">{f.name}</CardTitle>
                    <CardDescription className="line-clamp-2">
                      {f.description || 'Xem toàn bộ các phần phim thuộc vũ trụ này.'}
                    </CardDescription>
                  </CardHeader>
                </Card>
              </Link>
            ))}
          </div>
        ) : (
          <Card>
            <CardContent className="py-6 text-sm text-muted-foreground">
              Chưa có franchise nào.
            </CardContent>
          </Card>
        )}
      </section>
    </div>
  );
}
