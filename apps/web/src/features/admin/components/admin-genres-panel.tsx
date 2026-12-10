'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { CreateGenreInput, createGenreSchema } from '@moviehub/shared';
import { Trash2 } from 'lucide-react';
import { useForm } from 'react-hook-form';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Skeleton } from '@/components/ui/skeleton';
import {
  useCreateGenreMutation,
  useDeleteGenreMutation,
  useGenresQuery,
} from '@/features/movies/hooks/use-movies';

export function AdminGenresPanel() {
  const genresQuery = useGenresQuery();
  const createGenre = useCreateGenreMutation();
  const deleteGenre = useDeleteGenreMutation();

  const form = useForm<CreateGenreInput>({
    resolver: zodResolver(createGenreSchema),
    defaultValues: { name: '', slug: '' },
  });

  const onSubmit = (values: CreateGenreInput) => {
    createGenre.mutate(values, {
      onSuccess: () => form.reset({ name: '', slug: '' }),
    });
  };

  return (
    <div className="grid gap-6 md:grid-cols-[340px_1fr]">
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Thêm thể loại</CardTitle>
        </CardHeader>
        <CardContent>
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
              <FormField
                control={form.control}
                name="name"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Tên thể loại</FormLabel>
                    <FormControl>
                      <Input placeholder="Tài Liệu" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="slug"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Slug (tùy chọn)</FormLabel>
                    <FormControl>
                      <Input placeholder="tai-lieu" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <Button type="submit" className="w-full" disabled={createGenre.isPending}>
                {createGenre.isPending ? 'Đang tạo...' : 'Thêm thể loại'}
              </Button>
            </form>
          </Form>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Danh sách thể loại</CardTitle>
        </CardHeader>
        <CardContent>
          {genresQuery.isLoading ? (
            <Skeleton className="h-32 w-full" />
          ) : !genresQuery.data || genresQuery.data.length === 0 ? (
            <p className="text-sm text-muted-foreground">Chưa có thể loại nào.</p>
          ) : (
            <div className="divide-y">
              {genresQuery.data.map((genre) => (
                <div key={genre.id} className="flex items-center justify-between py-2.5">
                  <div className="flex items-center gap-2">
                    <span className="font-medium">{genre.name}</span>
                    <span className="text-xs text-muted-foreground">/{genre.slug}</span>
                    <Badge variant="secondary">{genre.movieCount ?? 0} phim</Badge>
                  </div>
                  <Button
                    size="icon"
                    variant="ghost"
                    className="text-destructive"
                    disabled={deleteGenre.isPending}
                    onClick={() => deleteGenre.mutate(genre.id)}
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
