'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import {
  CreateVideoSourceInput,
  VideoSourceType,
  createVideoSourceSchema,
} from '@moviehub/shared';
import { RefreshCw, Trash2, Upload } from 'lucide-react';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { toast } from 'sonner';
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
  useAdminEpisodeSourcesQuery,
  useCreateCloudflareUploadMutation,
  useCreateVideoSourceMutation,
  useDeleteVideoSourceMutation,
  useSyncCloudflareMutation,
} from '@/features/movies/hooks/use-movies';

export function AdminVideoSourcesDialog({
  episodeId,
  episodeTitle,
  onClose,
}: {
  episodeId: string | null;
  episodeTitle: string;
  onClose: () => void;
}) {
  const [cfLabel, setCfLabel] = useState('Cloudflare Stream HD');
  const [cfFile, setCfFile] = useState<File | null>(null);
  const [isUploadingCf, setIsUploadingCf] = useState(false);

  const sourcesQuery = useAdminEpisodeSourcesQuery(episodeId);
  const createSource = useCreateVideoSourceMutation(episodeId ?? '');
  const deleteSource = useDeleteVideoSourceMutation(episodeId ?? '');
  const initCfUpload = useCreateCloudflareUploadMutation(episodeId ?? '');
  const syncCf = useSyncCloudflareMutation(episodeId ?? '');

  const cloudflareEnabled = process.env.NEXT_PUBLIC_ENABLE_CLOUDFLARE_UPLOAD === 'true';

  const form = useForm<CreateVideoSourceInput>({
    resolver: zodResolver(createVideoSourceSchema),
    defaultValues: {
      label: 'HLS Server #1',
      type: VideoSourceType.EXTERNAL_URL,
      url: '',
      sortOrder: 0,
      isActive: true,
    },
  });

  const handleCloudflareUpload = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!cfFile || !episodeId) return;

    try {
      setIsUploadingCf(true);
      const { uploadUrl, source } = await initCfUpload.mutateAsync({
        label: cfLabel.trim() || 'Cloudflare Stream',
      });

      const body = new FormData();
      body.append('file', cfFile);

      const uploadRes = await fetch(uploadUrl, { method: 'POST', body });
      if (!uploadRes.ok) {
        throw new Error('Upload file lên Cloudflare Stream thất bại');
      }

      toast.success('Đã upload video lên Cloudflare Stream. Đang đồng bộ trạng thái...');
      setCfFile(null);
      await syncCf.mutateAsync(source.id).catch(() => undefined);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Upload Cloudflare thất bại');
    } finally {
      setIsUploadingCf(false);
    }
  };

  return (
    <Dialog open={Boolean(episodeId)} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="max-h-[90vh] max-w-2xl overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Quản lý nguồn phát Video</DialogTitle>
          <DialogDescription>{episodeTitle}</DialogDescription>
        </DialogHeader>

        <div className="space-y-6">
          {/* Thêm nguồn Embed / External URL */}
          <div className="space-y-3 rounded-lg border p-4">
            <h4 className="font-semibold">Thêm nguồn Embed / External URL (MP4 / HLS .m3u8)</h4>
            <Form {...form}>
              <form
                onSubmit={form.handleSubmit((vals) =>
                  createSource.mutate(vals, {
                    onSuccess: () =>
                      form.reset({
                        label: 'HLS Server',
                        type: VideoSourceType.EXTERNAL_URL,
                        url: '',
                        sortOrder: 0,
                        isActive: true,
                      }),
                  }),
                )}
                className="grid gap-3 sm:grid-cols-2"
              >
                <FormField
                  control={form.control}
                  name="label"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Tên nguồn</FormLabel>
                      <FormControl>
                        <Input placeholder="HLS VIP" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="type"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Loại nguồn</FormLabel>
                      <Select value={field.value} onValueChange={field.onChange}>
                        <FormControl>
                          <SelectTrigger>
                            <SelectValue />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          <SelectItem value={VideoSourceType.EXTERNAL_URL}>
                            External URL (MP4 / HLS .m3u8)
                          </SelectItem>
                          <SelectItem value={VideoSourceType.EMBED}>Embed / Iframe</SelectItem>
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="url"
                  render={({ field }) => (
                    <FormItem className="sm:col-span-2">
                      <FormLabel>URL phát</FormLabel>
                      <FormControl>
                        <Input
                          placeholder="https://test-streams.mux.dev/x36xhzz/x36xhzz.m3u8"
                          {...field}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <div className="sm:col-span-2">
                  <Button type="submit" disabled={createSource.isPending}>
                    {createSource.isPending ? 'Đang lưu...' : 'Thêm nguồn phát'}
                  </Button>
                </div>
              </form>
            </Form>
          </div>

          {/* Direct Creator Upload Cloudflare Stream */}
          {cloudflareEnabled ? (
            <form onSubmit={handleCloudflareUpload} className="space-y-3 rounded-lg border p-4">
              <h4 className="font-semibold">Upload trực tiếp lên Cloudflare Stream</h4>
              <div className="grid gap-3 sm:grid-cols-2">
                <Input
                  placeholder="Tên nguồn Cloudflare"
                  value={cfLabel}
                  onChange={(e) => setCfLabel(e.target.value)}
                />
                <Input
                  type="file"
                  accept="video/*"
                  onChange={(e) => setCfFile(e.target.files?.[0] ?? null)}
                />
              </div>
              <Button type="submit" variant="secondary" disabled={!cfFile || isUploadingCf}>
                <Upload className="h-4 w-4" />
                {isUploadingCf ? 'Đang upload lên Cloudflare...' : 'Upload lên Cloudflare Stream'}
              </Button>
            </form>
          ) : (
            <div className="rounded-lg border border-dashed p-3 text-xs text-muted-foreground">
              Cloudflare Stream direct upload đang tắt (bật qua{' '}
              <code>ENABLE_CLOUDFLARE_UPLOAD=true</code> và{' '}
              <code>NEXT_PUBLIC_ENABLE_CLOUDFLARE_UPLOAD=true</code>).
            </div>
          )}

          {/* Danh sách nguồn hiện có */}
          <div className="space-y-2">
            <h4 className="font-semibold">Danh sách nguồn hiện tại</h4>
            {sourcesQuery.isLoading ? (
              <Skeleton className="h-24 w-full" />
            ) : !sourcesQuery.data || sourcesQuery.data.length === 0 ? (
              <p className="text-sm text-muted-foreground">Chưa có nguồn phát nào.</p>
            ) : (
              <div className="divide-y rounded-lg border">
                {sourcesQuery.data.map((src) => (
                  <div key={src.id} className="flex items-center justify-between gap-2 p-3 text-sm">
                    <div className="min-w-0 space-y-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-medium">{src.label}</span>
                        <Badge variant="outline">{src.type}</Badge>
                        {src.cloudflareStatus ? (
                          <Badge variant="secondary">{src.cloudflareStatus}</Badge>
                        ) : null}
                      </div>
                      <p className="truncate text-xs text-muted-foreground">
                        {src.url || src.cloudflareVideoUid || 'Đang chờ xử lý'}
                      </p>
                    </div>
                    <div className="flex shrink-0 items-center gap-1">
                      {src.type === VideoSourceType.CLOUDFLARE_STREAM ? (
                        <Button
                          size="icon"
                          variant="ghost"
                          title="Đồng bộ trạng thái Cloudflare"
                          disabled={syncCf.isPending}
                          onClick={() => syncCf.mutate(src.id)}
                        >
                          <RefreshCw className="h-4 w-4" />
                        </Button>
                      ) : null}
                      <Button
                        size="icon"
                        variant="ghost"
                        className="text-destructive"
                        disabled={deleteSource.isPending}
                        onClick={() => deleteSource.mutate(src.id)}
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
