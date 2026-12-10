'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import {
  CreateEpisodeInput,
  CreateSeasonInput,
  MovieType,
  createEpisodeSchema,
  createSeasonSchema,
} from '@moviehub/shared';
import { Film, Trash2 } from 'lucide-react';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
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
import {
  useAdminMovieDetailQuery,
  useCreateEpisodeMutation,
  useCreateSeasonMutation,
  useDeleteEpisodeMutation,
  useDeleteSeasonMutation,
} from '@/features/movies/hooks/use-movies';
import { AdminVideoSourcesDialog } from './admin-video-sources-dialog';

export function AdminSeasonsEpisodesDialog({
  movieId,
  onClose,
}: {
  movieId: string | null;
  onClose: () => void;
}) {
  const [selectedEpisode, setSelectedEpisode] = useState<{ id: string; title: string } | null>(
    null,
  );
  const detailQuery = useAdminMovieDetailQuery(movieId);
  const movie = detailQuery.data;

  const createSeason = useCreateSeasonMutation(movieId ?? '');
  const deleteSeason = useDeleteSeasonMutation(movieId ?? '');
  const createEpisode = useCreateEpisodeMutation(movieId ?? '');
  const deleteEpisode = useDeleteEpisodeMutation(movieId ?? '');

  const seasonForm = useForm<CreateSeasonInput>({
    resolver: zodResolver(createSeasonSchema),
    defaultValues: { seasonNumber: 1, title: 'Season 1' },
  });

  const episodeForm = useForm<CreateEpisodeInput>({
    resolver: zodResolver(createEpisodeSchema),
    defaultValues: { seasonId: '', episodeNumber: 1, title: '', durationMins: 45 },
  });

  return (
    <Dialog open={Boolean(movieId)} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="max-h-[90vh] max-w-3xl overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Quản lý Season &amp; Tập phim</DialogTitle>
          <DialogDescription>
            {movie ? `${movie.title} (${movie.type})` : 'Đang tải thông tin phim...'}
          </DialogDescription>
        </DialogHeader>

        {detailQuery.isLoading || !movie ? (
          <Skeleton className="h-48 w-full" />
        ) : (
          <div className="space-y-6">
            {movie.type === MovieType.SERIES ? (
              <div className="space-y-3 rounded-lg border p-4">
                <h4 className="font-semibold">Seasons</h4>
                <Form {...seasonForm}>
                  <form
                    onSubmit={seasonForm.handleSubmit((vals) =>
                      createSeason.mutate(vals, {
                        onSuccess: () =>
                          seasonForm.reset({
                            seasonNumber: (movie.seasons.length || 0) + 2,
                            title: `Season ${(movie.seasons.length || 0) + 2}`,
                          }),
                      }),
                    )}
                    className="grid gap-2 sm:grid-cols-[100px_1fr_auto]"
                  >
                    <FormField
                      control={seasonForm.control}
                      name="seasonNumber"
                      render={({ field }) => (
                        <FormItem>
                          <FormControl>
                            <Input
                              type="number"
                              placeholder="Số"
                              value={field.value ?? ''}
                              onChange={(e) =>
                                field.onChange(
                                  e.target.value === '' ? 1 : Number(e.target.value),
                                )
                              }
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <FormField
                      control={seasonForm.control}
                      name="title"
                      render={({ field }) => (
                        <FormItem>
                          <FormControl>
                            <Input placeholder="Tên season (vd: Season 2)" {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <Button type="submit" disabled={createSeason.isPending}>
                      Thêm Season
                    </Button>
                  </form>
                </Form>

                <div className="space-y-1.5">
                  {movie.seasons.map((s) => (
                    <div
                      key={s.id}
                      className="flex items-center justify-between rounded border px-3 py-1.5 text-sm"
                    >
                      <span>
                        Season {s.seasonNumber}: {s.title} ({s.episodes.length} tập)
                      </span>
                      <Button
                        size="icon"
                        variant="ghost"
                        className="h-7 w-7 text-destructive"
                        onClick={() => deleteSeason.mutate(s.id)}
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </Button>
                    </div>
                  ))}
                </div>
              </div>
            ) : null}

            <div className="space-y-3 rounded-lg border p-4">
              <h4 className="font-semibold">Thêm Tập phim</h4>
              <Form {...episodeForm}>
                <form
                  onSubmit={episodeForm.handleSubmit((vals) =>
                    createEpisode.mutate(vals, {
                      onSuccess: () =>
                        episodeForm.reset({
                          seasonId: vals.seasonId ?? '',
                          episodeNumber: vals.episodeNumber + 1,
                          title: '',
                          durationMins: vals.durationMins,
                        }),
                    }),
                  )}
                  className="grid gap-3 sm:grid-cols-2"
                >
                  {movie.seasons.length > 0 ? (
                    <FormField
                      control={episodeForm.control}
                      name="seasonId"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Season</FormLabel>
                          <Select
                            value={field.value || 'NONE'}
                            onValueChange={(v) => field.onChange(v === 'NONE' ? '' : v)}
                          >
                            <FormControl>
                              <SelectTrigger>
                                <SelectValue placeholder="Chọn season" />
                              </SelectTrigger>
                            </FormControl>
                            <SelectContent>
                              <SelectItem value="NONE">Không thuộc season</SelectItem>
                              {movie.seasons.map((s) => (
                                <SelectItem key={s.id} value={s.id}>
                                  {s.title}
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  ) : null}

                  <FormField
                    control={episodeForm.control}
                    name="episodeNumber"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Số tập</FormLabel>
                        <FormControl>
                          <Input
                            type="number"
                            value={field.value ?? ''}
                            onChange={(e) =>
                              field.onChange(e.target.value === '' ? 1 : Number(e.target.value))
                            }
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={episodeForm.control}
                    name="title"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Tên tập</FormLabel>
                        <FormControl>
                          <Input placeholder="Tập 1: Khởi đầu" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={episodeForm.control}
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

                  <div className="sm:col-span-2">
                    <Button type="submit" disabled={createEpisode.isPending}>
                      {createEpisode.isPending ? 'Đang thêm...' : 'Thêm Tập phim'}
                    </Button>
                  </div>
                </form>
              </Form>

              <div className="divide-y pt-2">
                {movie.episodes.length === 0 ? (
                  <p className="text-sm text-muted-foreground">Chưa có tập phim nào.</p>
                ) : (
                  movie.episodes.map((ep) => (
                    <div key={ep.id} className="flex items-center justify-between py-2 text-sm">
                      <div className="flex items-center gap-2">
                        <Badge variant="outline">Tập {ep.episodeNumber}</Badge>
                        <span className="font-medium">{ep.title}</span>
                        <span className="text-xs text-muted-foreground">/{ep.slug}</span>
                      </div>
                      <div className="flex items-center gap-1">
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => setSelectedEpisode({ id: ep.id, title: ep.title })}
                        >
                          <Film className="h-3.5 w-3.5" />
                          Nguồn phát
                        </Button>
                        <Button
                          size="icon"
                          variant="ghost"
                          className="h-7 w-7 text-destructive"
                          onClick={() => deleteEpisode.mutate(ep.id)}
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </Button>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>
        )}
      </DialogContent>

      <AdminVideoSourcesDialog
        episodeId={selectedEpisode?.id ?? null}
        episodeTitle={selectedEpisode?.title ?? ''}
        onClose={() => setSelectedEpisode(null)}
      />
    </Dialog>
  );
}
