import { MovieSummaryDto, MovieType } from '@moviehub/shared';
import { Film, Star } from 'lucide-react';
import Link from 'next/link';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent } from '@/components/ui/card';

const TYPE_LABELS: Record<MovieType, string> = {
  [MovieType.MOVIE]: 'Phim lẻ',
  [MovieType.SERIES]: 'Phim bộ',
  [MovieType.SPECIAL]: 'Special',
};

export function MovieCard({ movie }: { movie: MovieSummaryDto }) {
  return (
    <Link href={`/movies/${movie.slug}`} className="group block h-full">
      <Card className="flex h-full flex-col overflow-hidden transition-all hover:border-primary/60 hover:shadow-md">
        <div className="relative aspect-[2/3] w-full overflow-hidden bg-muted">
          {movie.posterUrl ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={movie.posterUrl}
              alt={movie.title}
              className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
            />
          ) : (
            <div className="flex h-full w-full flex-col items-center justify-center gap-2 bg-gradient-to-br from-zinc-800 to-zinc-900 p-4 text-center text-zinc-300">
              <Film className="h-10 w-10 text-primary/80" />
              <span className="line-clamp-2 text-xs font-medium">{movie.title}</span>
            </div>
          )}
          <div className="absolute left-2 top-2">
            <Badge variant="secondary" className="bg-background/85 backdrop-blur">
              {TYPE_LABELS[movie.type]}
            </Badge>
          </div>
          {movie.avgRating > 0 ? (
            <div className="absolute right-2 top-2 flex items-center gap-1 rounded-md bg-black/75 px-2 py-0.5 text-xs font-medium text-amber-400">
              <Star className="h-3 w-3 fill-amber-400" />
              {movie.avgRating.toFixed(1)}
            </div>
          ) : null}
        </div>

        <CardContent className="flex flex-1 flex-col justify-between gap-2 p-3">
          <div>
            <h3 className="line-clamp-1 font-semibold group-hover:text-primary">{movie.title}</h3>
            {movie.originalTitle && movie.originalTitle !== movie.title ? (
              <p className="line-clamp-1 text-xs text-muted-foreground">{movie.originalTitle}</p>
            ) : null}
          </div>
          <div className="flex flex-wrap items-center gap-1.5 text-xs text-muted-foreground">
            {movie.releaseYear ? <span>{movie.releaseYear}</span> : null}
            {movie.genres.slice(0, 2).map((g) => (
              <Badge key={g.id} variant="outline" className="px-1.5 py-0 text-[10px]">
                {g.name}
              </Badge>
            ))}
          </div>
        </CardContent>
      </Card>
    </Link>
  );
}
