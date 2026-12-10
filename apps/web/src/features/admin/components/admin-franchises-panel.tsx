'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { CreateFranchiseInput, createFranchiseSchema } from '@moviehub/shared';
import { Trash2 } from 'lucide-react';
import { useForm } from 'react-hook-form';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Skeleton } from '@/components/ui/skeleton';
import { Textarea } from '@/components/ui/textarea';
import {
  useCreateFranchiseMutation,
  useDeleteFranchiseMutation,
  useFranchisesQuery,
} from '@/features/movies/hooks/use-movies';

export function AdminFranchisesPanel() {
  const franchisesQuery = useFranchisesQuery({ page: 1, limit: 50 });
  const createFranchise = useCreateFranchiseMutation();
  const deleteFranchise = useDeleteFranchiseMutation();

  const form = useForm<CreateFranchiseInput>({
    resolver: zodResolver(createFranchiseSchema),
    defaultValues: { name: '', slug: '', description: '', posterUrl: '', bannerUrl: '' },
  });

  const onSubmit = (values: CreateFranchiseInput) => {
    createFranchise.mutate(values, {
      onSuccess: () =>
        form.reset({ name: '', slug: '', description: '', posterUrl: '', bannerUrl: '' }),
    });
  };

  return (
    <div className="grid gap-6 md:grid-cols-[360px_1fr]">
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Thêm Franchise / Universe</CardTitle>
        </CardHeader>
        <CardContent>
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-3">
              <FormField
                control={form.control}
                name="name"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Tên Franchise</FormLabel>
                    <FormControl>
                      <Input placeholder="Star Wars" {...field} />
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
                      <Input placeholder="star-wars" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="description"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Mô tả</FormLabel>
                    <FormControl>
                      <Textarea placeholder="Mô tả vũ trụ phim..." {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <Button type="submit" className="w-full" disabled={createFranchise.isPending}>
                {createFranchise.isPending ? 'Đang tạo...' : 'Tạo Franchise'}
              </Button>
            </form>
          </Form>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Danh sách Franchise</CardTitle>
        </CardHeader>
        <CardContent>
          {franchisesQuery.isLoading ? (
            <Skeleton className="h-32 w-full" />
          ) : !franchisesQuery.data || franchisesQuery.data.items.length === 0 ? (
            <p className="text-sm text-muted-foreground">Chưa có franchise nào.</p>
          ) : (
            <div className="divide-y">
              {franchisesQuery.data.items.map((item) => (
                <div key={item.id} className="flex items-start justify-between gap-3 py-3">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-medium">{item.name}</span>
                      <Badge variant="secondary">{item.movieCount ?? 0} phim</Badge>
                    </div>
                    <p className="text-xs text-muted-foreground">/{item.slug}</p>
                    {item.description ? (
                      <p className="mt-1 line-clamp-2 text-xs text-muted-foreground">
                        {item.description}
                      </p>
                    ) : null}
                  </div>
                  <Button
                    size="icon"
                    variant="ghost"
                    className="text-destructive"
                    disabled={deleteFranchise.isPending}
                    onClick={() => deleteFranchise.mutate(item.id)}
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
