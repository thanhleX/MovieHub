'use client';

import { Role } from '@moviehub/shared';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useAuth } from '@/providers/auth-provider';
import { AdminFranchisesPanel } from './admin-franchises-panel';
import { AdminGenresPanel } from './admin-genres-panel';
import { AdminMoviesPanel } from './admin-movies-panel';

export function AdminDashboard() {
  const { user, isLoading } = useAuth();

  if (isLoading) {
    return (
      <div className="container space-y-4 py-8">
        <Skeleton className="h-10 w-64" />
        <Skeleton className="h-64 w-full" />
      </div>
    );
  }

  if (!user || user.role !== Role.ADMIN) {
    return (
      <div className="container py-12">
        <Card className="mx-auto max-w-md">
          <CardHeader>
            <CardTitle>Truy cập bị từ chối</CardTitle>
            <CardDescription>Chỉ tài khoản ADMIN mới có thể truy cập khu vực này.</CardDescription>
          </CardHeader>
          <CardContent>
            <Button asChild>
              <Link href="/login">Đăng nhập bằng tài khoản Admin</Link>
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="container space-y-6 py-8">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Quản trị nội dung MovieHub</h1>
        <p className="text-sm text-muted-foreground">
          Quản lý phim lẻ, phim bộ (season &amp; tập), thể loại và vũ trụ Franchise.
        </p>
      </div>

      <Tabs defaultValue="movies">
        <TabsList>
          <TabsTrigger value="movies">Phim &amp; Tập</TabsTrigger>
          <TabsTrigger value="genres">Thể loại</TabsTrigger>
          <TabsTrigger value="franchises">Franchise</TabsTrigger>
        </TabsList>

        <TabsContent value="movies" className="pt-4">
          <AdminMoviesPanel />
        </TabsContent>
        <TabsContent value="genres" className="pt-4">
          <AdminGenresPanel />
        </TabsContent>
        <TabsContent value="franchises" className="pt-4">
          <AdminFranchisesPanel />
        </TabsContent>
      </Tabs>
    </div>
  );
}
