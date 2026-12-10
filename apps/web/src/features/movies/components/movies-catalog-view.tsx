'use client';

import { MovieFilterQueryInput, MovieType } from '@moviehub/shared';
import { Film, Search } from 'lucide-react';
import { useRouter, useSearchParams } from 'next/navigation';
import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Skeleton } from '@/components/ui/skeleton';
import { useGenresQuery, useMoviesQuery } from '../hooks/use-movies';
import { MovieCard } from './movie-card';

export function MoviesCatalogView({
  initialFilters,
}: {
  initialFilters: Partial<MovieFilterQueryInput>;
}) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [searchInput, setSearchInput] = useState(initialFilters.search ?? '');

  const filters: Partial<MovieFilterQueryInput> = {
    page: Number(searchParams.get('page') ?? initialFilters.page ?? 1),
    limit: 12,
    type: (searchParams.get('type') as MovieType) || undefined,
    genre: searchParams.get('genre') || undefined,
    year: searchParams.get('year') ? Number(searchParams.get('year')) : undefined,
    search: searchParams.get('search') || undefined,
    sort: (searchParams.get('sort') as MovieFilterQueryInput['sort']) || 'latest',
  };

  const moviesQuery = useMoviesQuery(filters);
  const genresQuery = useGenresQuery();

  const updateParams = (updates: Record<string, string | undefined>) => {
    const next = new URLSearchParams(searchParams.toString());
    Object.entries(updates).forEach(([k, v]) => {
      if (!v || v === 'ALL') next.delete(k);
      else next.set(k, v);
    });
    if (!('page' in updates)) {
      next.delete('page');
    }
    const qs = next.toString();
    router.push(qs ? `/movies?${qs}` : '/movies');
  };

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    updateParams({ search: searchInput.trim() || undefined });
  };

  return (
    <div className="container space-y-6 py-8">
      <div className="space-y-2">
        <h1 className="text-3xl font-bold tracking-tight">Kho Phim &amp; Series</h1>
        <p className="text-sm text-muted-foreground">
          Khám phá phim lẻ, phim bộ và các special theo thể loại, năm phát hành.
        </p>
      </div>

      <Card>
        <CardContent className="grid gap-3 p-4 md:grid-cols-5">
          <form onSubmit={handleSearch} className="flex gap-2 md:col-span-2">
            <Input
              placeholder="Tìm tên phim..."
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
            />
            <Button type="submit" size="icon" variant="secondary" aria-label="Tìm kiếm">
              <Search className="h-4 w-4" />
            </Button>
          </form>

          <Select
            value={filters.type ?? 'ALL'}
            onValueChange={(value) => updateParams({ type: value === 'ALL' ? undefined : value })}
          >
            <SelectTrigger>
              <SelectValue placeholder="Loại phim" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="ALL">Tất cả loại</SelectItem>
              <SelectItem value={MovieType.MOVIE}>Phim lẻ</SelectItem>
              <SelectItem value={MovieType.SERIES}>Phim bộ</SelectItem>
              <SelectItem value={MovieType.SPECIAL}>Special</SelectItem>
            </SelectContent>
          </Select>

          <Select
            value={filters.genre ?? 'ALL'}
            onValueChange={(value) => updateParams({ genre: value === 'ALL' ? undefined : value })}
          >
            <SelectTrigger>
              <SelectValue placeholder="Thể loại" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="ALL">Tất cả thể loại</SelectItem>
              {genresQuery.data?.map((genre) => (
                <SelectItem key={genre.id} value={genre.slug}>
                  {genre.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

          <Select
            value={filters.sort ?? 'latest'}
            onValueChange={(value) => updateParams({ sort: value })}
          >
            <SelectTrigger>
              <SelectValue placeholder="Sắp xếp" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="latest">Mới nhất</SelectItem>
              <SelectItem value="popular">Xem nhiều</SelectItem>
              <SelectItem value="rating">Đánh giá cao</SelectItem>
              <SelectItem value="year">Năm phát hành</SelectItem>
            </SelectContent>
          </Select>
        </CardContent>
      </Card>

      {moviesQuery.isLoading ? (
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6">
          {Array.from({ length: 6 }).map((_, idx) => (
            <div key={idx} className="space-y-2">
              <Skeleton className="aspect-[2/3] w-full rounded-xl" />
              <Skeleton className="h-4 w-3/4" />
              <Skeleton className="h-3 w-1/2" />
            </div>
          ))}
        </div>
      ) : moviesQuery.isError ? (
        <div className="rounded-lg border border-destructive/40 bg-destructive/10 p-6 text-center text-sm text-destructive">
          Không thể tải danh sách phim. Vui lòng thử lại sau.
        </div>
      ) : !moviesQuery.data || moviesQuery.data.items.length === 0 ? (
        <div className="flex flex-col items-center justify-center gap-3 rounded-lg border border-dashed py-16 text-center">
          <Film className="h-10 w-10 text-muted-foreground" />
          <p className="text-sm text-muted-foreground">Không tìm thấy phim phù hợp với bộ lọc.</p>
          <Button variant="outline" size="sm" onClick={() => router.push('/movies')}>
            Xóa bộ lọc
          </Button>
        </div>
      ) : (
        <>
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6">
            {moviesQuery.data.items.map((movie) => (
              <MovieCard key={movie.id} movie={movie} />
            ))}
          </div>

          {moviesQuery.data.meta.totalPages > 1 ? (
            <div className="flex items-center justify-center gap-3 pt-4">
              <Button
                variant="outline"
                size="sm"
                disabled={!moviesQuery.data.meta.hasPrevPage}
                onClick={() => updateParams({ page: String((filters.page ?? 1) - 1) })}
              >
                Trang trước
              </Button>
              <span className="text-sm text-muted-foreground">
                Trang {moviesQuery.data.meta.page} / {moviesQuery.data.meta.totalPages}
              </span>
              <Button
                variant="outline"
                size="sm"
                disabled={!moviesQuery.data.meta.hasNextPage}
                onClick={() => updateParams({ page: String((filters.page ?? 1) + 1) })}
              >
                Trang sau
              </Button>
            </div>
          ) : null}
        </>
      )}
    </div>
  );
}
