'use client';

import { RefreshCw } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { useHealthStatus } from '../hooks/use-health';

export function SystemStatusCard() {
  const { data, isLoading, isError, error, refetch, isFetching } = useHealthStatus();

  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between space-y-0">
        <div>
          <CardTitle>Trạng thái API &amp; Cơ sở dữ liệu</CardTitle>
          <CardDescription>Kiểm tra kết nối trực tiếp tới NestJS `/api/v1/health`</CardDescription>
        </div>
        <Button variant="outline" size="sm" onClick={() => refetch()} disabled={isFetching}>
          <RefreshCw className={`h-4 w-4 ${isFetching ? 'animate-spin' : ''}`} />
          Kiểm tra lại
        </Button>
      </CardHeader>
      <CardContent>
        {isLoading ? (
          <div className="space-y-2">
            <Skeleton className="h-5 w-48" />
            <Skeleton className="h-5 w-64" />
          </div>
        ) : isError ? (
          <div className="rounded-md border border-destructive/30 bg-destructive/10 p-3 text-sm text-destructive">
            Không thể kết nối API: {error instanceof Error ? error.message : 'Lỗi không xác định'}
          </div>
        ) : data ? (
          <div className="flex flex-wrap items-center gap-3 text-sm">
            <Badge variant={data.status === 'ok' ? 'default' : 'destructive'}>
              API: {data.status.toUpperCase()}
            </Badge>
            <Badge variant={data.database === 'connected' ? 'secondary' : 'destructive'}>
              PostgreSQL: {data.database}
            </Badge>
            <Badge variant="outline">Google Login: {data.features.googleLogin ? 'ON' : 'OFF'}</Badge>
            <Badge variant="outline">
              Cloudflare Upload: {data.features.cloudflareUpload ? 'ON' : 'OFF'}
            </Badge>
          </div>
        ) : null}
      </CardContent>
    </Card>
  );
}
