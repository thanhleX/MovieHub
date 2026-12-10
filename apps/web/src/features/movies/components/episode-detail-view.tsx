'use client';

import { ChevronRight } from 'lucide-react';
import Link from 'next/link';
import { VideoPlayer } from '@/components/player/video-player';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { useEpisodeDetailQuery } from '../hooks/use-movies';

export function EpisodeDetailView({
  movieSlug,
  episodeSlug,
}: {
  movieSlug: string;
  episodeSlug: string;
}) {
  const { data: episode, isLoading, isError } = useEpisodeDetailQuery(movieSlug, episodeSlug);

  if (isLoading) {
    return (
      <div className="container space-y-6 py-8">
        <Skeleton className="aspect-video w-full rounded-xl" />
        <Skeleton className="h-32 w-full rounded-xl" />
      </div>
    );
  }

  if (isError || !episode) {
    return (
      <div className="container py-16 text-center">
        <Card className="mx-auto max-w-md">
          <CardHeader>
            <CardTitle>Không tìm thấy tập phim</CardTitle>
            <CardDescription>Tập phim không tồn tại hoặc phim chưa được xuất bản.</CardDescription>
          </CardHeader>
          <CardContent>
            <Button asChild>
              <Link href={`/movies/${movieSlug}`}>Quay lại trang phim</Link>
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="container space-y-6 py-8">
      <nav className="flex flex-wrap items-center gap-1.5 text-sm text-muted-foreground">
        <Link href="/movies" className="hover:text-foreground">
          Kho phim
        </Link>
        <ChevronRight className="h-4 w-4" />
        <Link href={`/movies/${episode.movie.slug}`} className="hover:text-foreground">
          {episode.movie.title}
        </Link>
        {episode.season ? (
          <>
            <ChevronRight className="h-4 w-4" />
            <span>{episode.season.title}</span>
          </>
        ) : null}
        <ChevronRight className="h-4 w-4" />
        <span className="font-medium text-foreground">{episode.title}</span>
      </nav>

      <VideoPlayer
        sources={episode.videoSources}
        title={`${episode.movie.title} - ${episode.title}`}
        posterUrl={episode.thumbnailUrl ?? episode.movie.posterUrl}
      />

      <div className="grid gap-6 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle>{episode.title}</CardTitle>
            <CardDescription>
              Tập {episode.episodeNumber}
              {episode.durationMins ? ` · ${episode.durationMins} phút` : ''}
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <p className="text-sm text-muted-foreground">
              {episode.description || 'Chưa có mô tả chi tiết cho tập này.'}
            </p>
            <div className="rounded-lg border border-dashed p-4 text-sm text-muted-foreground">
              Khu vực bình luận riêng cho tập phim này sẽ được kích hoạt ở Phase 4.
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-base">Danh sách tập</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2">
            {episode.siblingEpisodes.map((ep) => {
              const isCurrent = ep.id === episode.id;
              return (
                <Link
                  key={ep.id}
                  href={`/movies/${episode.movie.slug}/episodes/${ep.slug}`}
                  className={`block rounded-md border px-3 py-2 text-sm transition-colors ${
                    isCurrent
                      ? 'border-primary bg-primary/10 font-medium text-primary'
                      : 'hover:bg-accent'
                  }`}
                >
                  Tập {ep.episodeNumber}: {ep.title}
                </Link>
              );
            })}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
