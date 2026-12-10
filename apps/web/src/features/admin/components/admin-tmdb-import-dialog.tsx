'use client';

import { Download, Search } from 'lucide-react';
import { useState } from 'react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Skeleton } from '@/components/ui/skeleton';
import {
  useFranchisesQuery,
  useImportTmdbMutation,
  useTmdbSearchQuery,
} from '@/features/movies/hooks/use-movies';

export function AdminTmdbImportDialog({
  open,
  onOpenChange,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  const [searchInput, setSearchInput] = useState('');
  const [submittedQuery, setSubmittedQuery] = useState('');
  const [mediaFilter, setMediaFilter] = useState<'all' | 'movie' | 'tv'>('all');
  const [franchiseId, setFranchiseId] = useState<string>('');

  const searchQuery = useTmdbSearchQuery(
    submittedQuery,
    mediaFilter === 'all' ? undefined : mediaFilter,
  );
  const franchisesQuery = useFranchisesQuery({ page: 1, limit: 50 });
  const importMutation = useImportTmdbMutation();

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    setSubmittedQuery(searchInput.trim());
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90vh] max-w-2xl overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Import phim từ TMDB</DialogTitle>
          <DialogDescription>
            Tìm phim hoặc series trên TMDB và import metadata (poster, backdrop, mô tả, thể loại,
            diễn viên, trailer).
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSearch} className="grid gap-2 sm:grid-cols-[1fr_140px_auto]">
          <Input
            placeholder="Nhập tên phim trên TMDB (vd: Interstellar)..."
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
          />
          <Select
            value={mediaFilter}
            onValueChange={(v) => setMediaFilter(v as 'all' | 'movie' | 'tv')}
          >
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Tất cả</SelectItem>
              <SelectItem value="movie">Phim lẻ</SelectItem>
              <SelectItem value="tv">Series (TV)</SelectItem>
            </SelectContent>
          </Select>
          <Button type="submit" disabled={searchInput.trim().length < 2}>
            <Search className="h-4 w-4" />
            Tìm TMDB
          </Button>
        </form>

        <div className="space-y-2">
          <label className="text-xs font-medium text-muted-foreground">
            Gắn vào Franchise (tùy chọn khi import)
          </label>
          <Select
            value={franchiseId || 'NONE'}
            onValueChange={(v) => setFranchiseId(v === 'NONE' ? '' : v)}
          >
            <SelectTrigger>
              <SelectValue placeholder="Không gắn franchise" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="NONE">Không gắn franchise</SelectItem>
              {franchisesQuery.data?.items.map((f) => (
                <SelectItem key={f.id} value={f.id}>
                  {f.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div className="space-y-3">
          {searchQuery.isLoading ? (
            <div className="space-y-2">
              <Skeleton className="h-20 w-full" />
              <Skeleton className="h-20 w-full" />
            </div>
          ) : searchQuery.isError ? (
            <div className="rounded-md border border-destructive/30 bg-destructive/10 p-3 text-sm text-destructive">
              {searchQuery.error instanceof Error
                ? searchQuery.error.message
                : 'Không thể tìm kiếm trên TMDB.'}
            </div>
          ) : submittedQuery && (!searchQuery.data || searchQuery.data.length === 0) ? (
            <p className="py-4 text-center text-sm text-muted-foreground">
              Không tìm thấy kết quả phù hợp trên TMDB.
            </p>
          ) : (
            searchQuery.data?.map((item) => (
              <div
                key={`${item.mediaType}-${item.tmdbId}`}
                className="flex items-center justify-between gap-3 rounded-lg border p-3"
              >
                <div className="flex items-center gap-3">
                  {item.posterUrl ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={item.posterUrl}
                      alt={item.title}
                      className="h-16 w-11 rounded object-cover"
                    />
                  ) : (
                    <div className="h-16 w-11 rounded bg-muted" />
                  )}
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-medium">{item.title}</span>
                      <Badge variant="outline">{item.mediaType.toUpperCase()}</Badge>
                    </div>
                    <div className="text-xs text-muted-foreground">
                      TMDB #{item.tmdbId}
                      {item.releaseYear ? ` · ${item.releaseYear}` : ''}
                    </div>
                  </div>
                </div>
                <Button
                  size="sm"
                  disabled={importMutation.isPending}
                  onClick={() =>
                    importMutation.mutate(
                      {
                        tmdbId: item.tmdbId,
                        mediaType: item.mediaType,
                        franchiseId: franchiseId || undefined,
                        isFeatured: false,
                        isPublished: true,
                      },
                      {
                        onSuccess: () => onOpenChange(false),
                      },
                    )
                  }
                >
                  <Download className="h-4 w-4" />
                  Import
                </Button>
              </div>
            ))
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
