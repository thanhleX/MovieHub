import { HydrationBoundary, dehydrate } from '@tanstack/react-query';
import { Clapperboard, MessageSquare, MessagesSquare, ShieldCheck } from 'lucide-react';
import Link from 'next/link';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { getHealthStatus, healthKeys } from '@/features/health/api/get-health';
import { SystemStatusCard } from '@/features/health/components/system-status-card';
import { makeQueryClient } from '@/lib/query-client';

export const dynamic = 'force-dynamic';

export default async function HomePage() {
  const queryClient = makeQueryClient();
  try {
    await queryClient.prefetchQuery({
      queryKey: healthKeys.status(),
      queryFn: getHealthStatus,
    });
  } catch {
    // Client component will surface connection status if API is offline during SSR
  }

  return (
    <HydrationBoundary state={dehydrate(queryClient)}>
      <div className="container space-y-8 py-10">
        <section className="space-y-4">
          <Badge variant="secondary">Phase 0 — Architecture &amp; Foundation</Badge>
          <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">
            MovieHub: Streaming, VOZ Forum &amp; Messenger
          </h1>
          <p className="max-w-2xl text-muted-foreground">
            Monorepo NestJS Modular Monolith + Next.js App Router + Prisma PostgreSQL + shadcn/ui +
            TanStack Query.
          </p>
          <div className="flex flex-wrap gap-3">
            <Button asChild>
              <a href="http://localhost:4000/api/docs" target="_blank" rel="noreferrer">
                Mở Swagger API Docs
              </a>
            </Button>
            <Button variant="outline" asChild>
              <a href="http://localhost:8025" target="_blank" rel="noreferrer">
                Mở Mailpit UI
              </a>
            </Button>
            <Button variant="secondary" asChild>
              <Link href="/admin">Khu vực Admin</Link>
            </Button>
            <Button variant="secondary" asChild>
              <Link href="/moderation">Khu vực Kiểm duyệt</Link>
            </Button>
          </div>
        </section>

        <SystemStatusCard />

        <section className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          <Card>
            <CardHeader>
              <Clapperboard className="h-5 w-5 text-primary" />
              <CardTitle className="text-base">Movie, Series &amp; Franchise</CardTitle>
              <CardDescription>Phim lẻ, phim bộ theo Season/Episode và vũ trụ phim.</CardDescription>
            </CardHeader>
            <CardContent className="text-xs text-muted-foreground">Triển khai Phase 2–4</CardContent>
          </Card>

          <Card id="forum">
            <CardHeader>
              <MessageSquare className="h-5 w-5 text-primary" />
              <CardTitle className="text-base">VOZ-style Forum</CardTitle>
              <CardDescription>
                Danh mục, thread, bài viết quote, reaction tách biệt hoàn toàn.
              </CardDescription>
            </CardHeader>
            <CardContent className="text-xs text-muted-foreground">Triển khai Phase 5</CardContent>
          </Card>

          <Card id="messenger">
            <CardHeader>
              <MessagesSquare className="h-5 w-5 text-primary" />
              <CardTitle className="text-base">Realtime Messenger</CardTitle>
              <CardDescription>
                Chat 1-1 &amp; nhóm, trạng thái đã gửi/đã đọc và đính kèm mở rộng.
              </CardDescription>
            </CardHeader>
            <CardContent className="text-xs text-muted-foreground">Triển khai Phase 6</CardContent>
          </Card>

          <Card>
            <CardHeader>
              <ShieldCheck className="h-5 w-5 text-primary" />
              <CardTitle className="text-base">Auth, Event &amp; Moderation</CardTitle>
              <CardDescription>
                JWT rotation, Google Sign-In, React Email &amp; kiểm duyệt có log.
              </CardDescription>
            </CardHeader>
            <CardContent className="text-xs text-muted-foreground">Triển khai Phase 1 &amp; 6</CardContent>
          </Card>
        </section>
      </div>
    </HydrationBoundary>
  );
}
