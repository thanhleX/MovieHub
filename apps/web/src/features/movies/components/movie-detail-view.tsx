'use client';

import { MovieType } from '@moviehub/shared';
import { Calendar, Clock, Film, Layers, Play, Star } from 'lucide-react';
import Link from 'next/link';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useMovieDetailQuery } from '../hooks/use-movies';

export function MovieDetailView({ slug }: { slug: string }) {
  const { data: movie, isLoading, isError } = useMovieDetailQuery(slug);

  if (isLoading) {
    return (
      <div className="container space-y-6 py-8">
        <Skeleton className="h-64 w-full rounded-xl" />
        <Skeleton className="h-40 w-full rounded-xl" />
      </div>
    );
  }

  if (isError || !movie) {
    return (
      <div className="container py-16 text-center">
        <Card className="mx-auto max-w-md">
          <CardHeader>
            <CardTitle>Không tìm thấy phim</CardTitle>
            <CardDescription>Phim có thể đã bị ẩn hoặc đường dẫn không tồn tại.</CardDescription>
          </CardHeader>
          <CardContent>
            <Button asChild>
              <Link href="/movies">Quay lại kho phim</Link>
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  const firstEpisode =
    movie.seasons[0]?.episodes[0] ?? movie.episodes[0] ?? null;
  const standaloneEpisodes = movie.episodes.filter((ep) => !ep.seasonId);

  return (
    <div className="container space-y-8 py-8">
      <div className="grid gap-6 md:grid-cols-[240px_1fr]">
        <div className="aspect-[2/3] overflow-hidden rounded-xl border bg-muted">
          {movie.posterUrl ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={movie.posterUrl} alt={movie.title} className="h-full w-full object-cover" />
          ) : (
            <div className="flex h-full w-full flex-col items-center justify-center gap-2 bg-zinc-900 p-4 text-center text-zinc-300">
              <Film className="h-12 w-12 text-primary" />
              <span className="text-sm font-medium">{movie.title}</span>
            </div>
          )}
        </div>

        <div className="space-y-4">
          <div className="flex flex-wrap items-center gap-2">
            <Badge>{movie.type}</Badge>
            {movie.franchise ? (
              <Link href={`/franchises/${movie.franchise.slug}`}>
                <Badge variant="secondary" className="gap-1 hover:bg-secondary/80">
                  <Layers className="h-3 w-3" />
                  {movie.franchise.name}
                  {movie.franchiseOrder ? ` (#${movie.franchiseOrder})` : ''}
                </Badge>
              </Link>
            ) : null}
          </div>

          <div>
            <h1 className="text-3xl font-bold tracking-tight">{movie.title}</h1>
            {movie.originalTitle && movie.originalTitle !== movie.title ? (
              <p className="text-muted-foreground">{movie.originalTitle}</p>
            ) : null}
          </div>

          <div className="flex flex-wrap items-center gap-4 text-sm text-muted-foreground">
            {movie.releaseYear ? (
              <span className="flex items-center gap-1">
                <Calendar className="h-4 w-4" /> {movie.releaseYear}
              </span>
            ) : null}
            {movie.durationMins ? (
              <span className="flex items-center gap-1">
                <Clock className="h-4 w-4" /> {movie.durationMins} phút
              </span>
            ) : null}
            <span className="flex items-center gap-1 text-amber-500">
              <Star className="h-4 w-4 fill-amber-500" />
              {movie.avgRating > 0 ? `${movie.avgRating.toFixed(1)} (${movie.ratingCount})` : 'Chưa có đánh giá'}
            </span>
            {movie.country ? <span>{movie.country}</span> : null}
          </div>

          <div className="flex flex-wrap gap-2">
            {movie.genres.map((g) => (
              <Link key={g.id} href={`/movies?genre=${g.slug}`}>
                <Badge variant="outline" className="hover:border-primary">
                  {g.name}
                </Badge>
              </Link>
            ))}
          </div>

          <p className="max-w-3xl text-sm leading-relaxed text-muted-foreground">
            {movie.overview || 'Chưa có mô tả cho bộ phim này.'}
          </p>

          <div className="flex flex-wrap gap-3 pt-2">
            {firstEpisode ? (
              <Button asChild size="lg">
                <Link href={`/movies/${movie.slug}/episodes/${firstEpisode.slug}`}>
                  <Play className="h-4 w-4" />
                  {movie.type === MovieType.SERIES ? 'Xem từ Tập 1' : 'Xem phim ngay'}
                </Link>
              </Button>
            ) : (
              <Button disabled size="lg">
                Chưa có tập phim nào
              </Button>
            )}
            {movie.trailerUrl ? (
              <Button variant="outline" size="lg" asChild>
                <a href={movie.trailerUrl} target="_blank" rel="noreferrer">
                  Xem Trailer
                </a>
              </Button>
            ) : null}
          </div>
        </div>
      </div>

      {/* Danh sách Season & Tập */}
      <Card>
        <CardHeader>
          <CardTitle>Danh sách tập phim</CardTitle>
          <CardDescription>
            Chọn tập để mở trang chi tiết tập, trình phát video và bình luận riêng theo tập.
          </CardDescription>
        </CardHeader>
        <CardContent>
          {movie.seasons.length > 0 ? (
            <Tabs defaultValue={movie.seasons[0].id}>
              <TabsList className="flex-wrap">
                {movie.seasons.map((season) => (
                  <TabsTrigger key={season.id} value={season.id}>
                    {season.title}
                  </TabsTrigger>
                ))}
              </TabsList>
              {movie.seasons.map((season) => (
                <TabsContent key={season.id} value={season.id} className="pt-4">
                  {season.episodes.length === 0 ? (
                    <p className="text-sm text-muted-foreground">Chưa có tập nào trong season này.</p>
                  ) : (
                    <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                      {season.episodes.map((ep) => (
                        <Link
                          key={ep.id}
                          href={`/movies/${movie.slug}/episodes/${ep.slug}`}
                          className="flex items-center justify-between rounded-lg border p-3 transition-colors hover:border-primary hover:bg-accent"
                        >
                          <div>
                            <div className="text-sm font-medium">{ep.title}</div>
                            <div className="text-xs text-muted-foreground">
                              Tập {ep.episodeNumber}
                              {ep.durationMins ? ` · ${ep.durationMins} phút` : ''}
                            </div>
                          </div>
                          <Play className="h-4 w-4 text-primary" />
                        </Link>
                      ))}
                    </div>
                  )}
                </TabsContent>
              ))}
            </Tabs>
          ) : standaloneEpisodes.length > 0 ? (
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {standaloneEpisodes.map((ep) => (
                <Link
                  key={ep.id}
                  href={`/movies/${movie.slug}/episodes/${ep.slug}`}
                  className="flex items-center justify-between rounded-lg border p-3 transition-colors hover:border-primary hover:bg-accent"
                >
                  <div>
                    <div className="text-sm font-medium">{ep.title}</div>
                    <div className="text-xs text-muted-foreground">
                      Tập {ep.episodeNumber}
                      {ep.durationMins ? ` · ${ep.durationMins} phút` : ''}
                    </div>
                  </div>
                  <Play className="h-4 w-4 text-primary" />
                </Link>
              ))}
            </div>
          ) : (
            <p className="text-sm text-muted-foreground">Chưa có tập phim nào được thêm.</p>
          )}
        </CardContent>
      </Card>

      {/* Diễn viên (nếu có từ TMDB) */}
      {movie.cast && movie.cast.length > 0 ? (
        <Card>
          <CardHeader>
            <CardTitle>Diễn viên</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6">
              {movie.cast.map((actor, idx) => (
                <div key={`${actor.name}-${idx}`} className="rounded-lg border p-2.5 text-sm">
                  <div className="line-clamp-1 font-medium">{actor.name}</div>
                  {actor.character ? (
                    <div className="line-clamp-1 text-xs text-muted-foreground">
                      {actor.character}
                    </div>
                  ) : null}
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      ) : null}

      {/* Khu vực mở rộng Phase 4 */}
      <Card>
        <CardHeader>
          <CardTitle>Bình luận phim</CardTitle>
          <CardDescription>
            Khu vực bình luận riêng cho phim (trả lời, reaction, chỉnh sửa) sẽ được kích hoạt ở Phase 4.
          </CardDescription>
        </CardHeader>
      </Card>
    </div>
  );
}
