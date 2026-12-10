'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import {
  CreateMovieInput,
  MovieSummaryDto,
  MovieType,
  createMovieSchema,
} from '@moviehub/shared';
import { Download, ListVideo, Pencil, Plus, Trash2 } from 'lucide-react';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Skeleton } from '@/components/ui/skeleton';
import { Switch } from '@/components/ui/switch';
import { Textarea } from '@/components/ui/textarea';
import {
  useAdminMoviesQuery,
  useCreateMovieMutation,
  useDeleteMovieMutation,
  useFranchisesQuery,
  useGenresQuery,
  useUpdateMovieMutation,
} from '@/features/movies/hooks/use-movies';
import { AdminSeasonsEpisodesDialog } from './admin-seasons-episodes-dialog';
import { AdminTmdbImportDialog } from './admin-tmdb-import-dialog';

export function AdminMoviesPanel() {
  const [formOpen, setFormOpen] = useState(false);
  const [tmdbOpen, setTmdbOpen] = useState(false);
  const [editingMovie, setEditingMovie] = useState<MovieSummaryDto | null>(null);
  const [manageEpisodesMovieId, setManageEpisodesMovieId] = useState<string | null>(null);

  const moviesQuery = useAdminMoviesQuery({ page: 1, limit: 50, sort: 'latest' });
  const genresQuery = useGenresQuery();
  const franchisesQuery = useFranchisesQuery({ page: 1, limit: 50 });

  const createMovie = useCreateMovieMutation();
  const updateMovie = useUpdateMovieMutation();
  const deleteMovie = useDeleteMovieMutation();

  const form = useForm<CreateMovieInput>({
    resolver: zodResolver(createMovieSchema),
    defaultValues: {
      type: MovieType.MOVIE,
      title: '',
      originalTitle: '',
      slug: '',
      overview: '',
      posterUrl: '',
      releaseYear: 2024,
      durationMins: 120,
      country: '',
      franchiseId: '',
      genreIds: [],
      isFeatured: false,
      isPublished: true,
    },
  });

  const openCreate = () => {
    setEditingMovie(null);
    form.reset({
      type: MovieType.MOVIE,
      title: '',
      originalTitle: '',
      slug: '',
      overview: '',
      posterUrl: '',
      releaseYear: 2024,
      durationMins: 120,
      country: '',
      franchiseId: '',
      genreIds: [],
      isFeatured: false,
      isPublished: true,
    });
    setFormOpen(true);
  };

  const openEdit = (movie: MovieSummaryDto) => {
    setEditingMovie(movie);
    form.reset({
      type: movie.type,
      title: movie.title,
      originalTitle: movie.originalTitle ?? '',
      slug: movie.slug,
      overview: movie.overview ?? '',
      posterUrl: movie.posterUrl ?? '',
      releaseYear: movie.releaseYear ?? undefined,
      durationMins: movie.durationMins ?? undefined,
      country: movie.country ?? '',
      franchiseId: movie.franchiseId ?? '',
      franchiseOrder: movie.franchiseOrder ?? undefined,
      genreIds: movie.genres.map((g) => g.id),
      isFeatured: movie.isFeatured,
      isPublished: movie.isPublished,
    });
    setFormOpen(true);
  };

  const onSubmit = (values: CreateMovieInput) => {
    if (editingMovie) {
      updateMovie.mutate(
        { id: editingMovie.id, input: values },
        { onSuccess: () => setFormOpen(false) },
      );
    } else {
      createMovie.mutate(values, { onSuccess: () => setFormOpen(false) });
    }
  };

  const toggleGenre = (genreId: string) => {
    const current = form.getValues('genreIds') ?? [];
    if (current.includes(genreId)) {
      form.setValue(
        'genreIds',
        current.filter((id) => id !== genreId),
      );
    } else {
      form.setValue('genreIds', [...current, genreId]);
    }
  };

  const selectedGenres = form.watch('genreIds') ?? [];

  return (
    <>
      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0">
          <CardTitle className="text-lg">Quản lý Phim &amp; Series</CardTitle>
          <div className="flex items-center gap-2">
            <Button size="sm" variant="outline" onClick={() => setTmdbOpen(true)}>
              <Download className="h-4 w-4" />
              Import TMDB
            </Button>
            <Button size="sm" onClick={openCreate}>
              <Plus className="h-4 w-4" />
              Thêm Phim mới
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          {moviesQuery.isLoading ? (
            <Skeleton className="h-48 w-full" />
          ) : !moviesQuery.data || moviesQuery.data.items.length === 0 ? (
            <p className="text-sm text-muted-foreground">Chưa có phim nào.</p>
          ) : (
            <div className="divide-y">
              {moviesQuery.data.items.map((movie) => (
                <div
                  key={movie.id}
                  className="flex flex-wrap items-center justify-between gap-3 py-3"
                >
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-semibold">{movie.title}</span>
                      <Badge variant="outline">{movie.type}</Badge>
                      {movie.isFeatured ? <Badge>Nổi bật</Badge> : null}
                      {!movie.isPublished ? <Badge variant="destructive">Ẩn</Badge> : null}
                    </div>
                    <div className="text-xs text-muted-foreground">
                      /{movie.slug}
                      {movie.releaseYear ? ` · ${movie.releaseYear}` : ''}
                      {movie.franchise ? ` · ${movie.franchise.name}` : ''}
                    </div>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => setManageEpisodesMovieId(movie.id)}
                    >
                      <ListVideo className="h-4 w-4" />
                      Season / Tập
                    </Button>
                    <Button size="icon" variant="ghost" onClick={() => openEdit(movie)}>
                      <Pencil className="h-4 w-4" />
                    </Button>
                    <Button
                      size="icon"
                      variant="ghost"
                      className="text-destructive"
                      disabled={deleteMovie.isPending}
                      onClick={() => deleteMovie.mutate(movie.id)}
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      <Dialog open={formOpen} onOpenChange={setFormOpen}>
        <DialogContent className="max-h-[90vh] max-w-2xl overflow-y-auto">
          <DialogHeader>
            <DialogTitle>{editingMovie ? 'Cập nhật phim' : 'Thêm phim mới'}</DialogTitle>
          </DialogHeader>
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
              <div className="grid gap-4 sm:grid-cols-2">
                <FormField
                  control={form.control}
                  name="type"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Loại</FormLabel>
                      <Select value={field.value} onValueChange={field.onChange}>
                        <FormControl>
                          <SelectTrigger>
                            <SelectValue />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          <SelectItem value={MovieType.MOVIE}>Phim lẻ</SelectItem>
                          <SelectItem value={MovieType.SERIES}>Phim bộ (Series)</SelectItem>
                          <SelectItem value={MovieType.SPECIAL}>Special</SelectItem>
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="franchiseId"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Franchise / Universe</FormLabel>
                      <Select
                        value={field.value || 'NONE'}
                        onValueChange={(v) => field.onChange(v === 'NONE' ? '' : v)}
                      >
                        <FormControl>
                          <SelectTrigger>
                            <SelectValue placeholder="Không thuộc franchise" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          <SelectItem value="NONE">Không có</SelectItem>
                          {franchisesQuery.data?.items.map((f) => (
                            <SelectItem key={f.id} value={f.id}>
                              {f.name}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <FormField
                  control={form.control}
                  name="title"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Tên phim</FormLabel>
                      <FormControl>
                        <Input placeholder="Inception" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="originalTitle"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Tên gốc</FormLabel>
                      <FormControl>
                        <Input placeholder="Inception" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>

              <div className="grid gap-4 sm:grid-cols-3">
                <FormField
                  control={form.control}
                  name="releaseYear"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Năm</FormLabel>
                      <FormControl>
                        <Input
                          type="number"
                          value={field.value ?? ''}
                          onChange={(e) =>
                            field.onChange(
                              e.target.value === '' ? undefined : Number(e.target.value),
                            )
                          }
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="durationMins"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Thời lượng (phút)</FormLabel>
                      <FormControl>
                        <Input
                          type="number"
                          value={field.value ?? ''}
                          onChange={(e) =>
                            field.onChange(
                              e.target.value === '' ? undefined : Number(e.target.value),
                            )
                          }
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="country"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Quốc gia</FormLabel>
                      <FormControl>
                        <Input placeholder="United States" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>

              <FormField
                control={form.control}
                name="posterUrl"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Poster URL</FormLabel>
                    <FormControl>
                      <Input placeholder="https://image.tmdb.org/..." {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="overview"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Mô tả</FormLabel>
                    <FormControl>
                      <Textarea placeholder="Nội dung tóm tắt..." {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <div className="space-y-2">
                <FormLabel>Thể loại</FormLabel>
                <div className="flex flex-wrap gap-2">
                  {genresQuery.data?.map((g) => {
                    const active = selectedGenres.includes(g.id);
                    return (
                      <Button
                        key={g.id}
                        type="button"
                        size="sm"
                        variant={active ? 'default' : 'outline'}
                        onClick={() => toggleGenre(g.id)}
                      >
                        {g.name}
                      </Button>
                    );
                  })}
                </div>
              </div>

              <div className="flex flex-wrap gap-6 pt-2">
                <FormField
                  control={form.control}
                  name="isFeatured"
                  render={({ field }) => (
                    <FormItem className="flex items-center gap-2 space-y-0">
                      <FormControl>
                        <Switch checked={field.value} onCheckedChange={field.onChange} />
                      </FormControl>
                      <FormLabel>Phim nổi bật</FormLabel>
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="isPublished"
                  render={({ field }) => (
                    <FormItem className="flex items-center gap-2 space-y-0">
                      <FormControl>
                        <Switch checked={field.value} onCheckedChange={field.onChange} />
                      </FormControl>
                      <FormLabel>Xuất bản công khai</FormLabel>
                    </FormItem>
                  )}
                />
              </div>

              <Button
                type="submit"
                className="w-full"
                disabled={createMovie.isPending || updateMovie.isPending}
              >
                {editingMovie ? 'Lưu cập nhật' : 'Tạo phim'}
              </Button>
            </form>
          </Form>
        </DialogContent>
      </Dialog>

      <AdminSeasonsEpisodesDialog
        movieId={manageEpisodesMovieId}
        onClose={() => setManageEpisodesMovieId(null)}
      />

      <AdminTmdbImportDialog open={tmdbOpen} onOpenChange={setTmdbOpen} />
    </>
  );
}
