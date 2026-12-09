import { Film, MessageSquare, MessagesSquare } from 'lucide-react';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { ThemeToggle } from './theme-toggle';

export function SiteHeader() {
  return (
    <header className="sticky top-0 z-40 border-b bg-background/95 backdrop-blur">
      <div className="container flex h-16 items-center justify-between gap-4">
        <div className="flex items-center gap-6">
          <Link href="/" className="flex items-center gap-2 font-bold tracking-tight">
            <Film className="h-5 w-5 text-primary" />
            <span className="text-lg">MovieHub</span>
          </Link>
          <nav className="hidden items-center gap-4 text-sm text-muted-foreground md:flex">
            <Link href="/" className="transition-colors hover:text-foreground">
              Phim & Series
            </Link>
            <Link
              href="/#forum"
              className="flex items-center gap-1 transition-colors hover:text-foreground"
            >
              <MessageSquare className="h-4 w-4" />
              Forum
            </Link>
            <Link
              href="/#messenger"
              className="flex items-center gap-1 transition-colors hover:text-foreground"
            >
              <MessagesSquare className="h-4 w-4" />
              Messenger
            </Link>
          </nav>
        </div>

        <div className="flex items-center gap-2">
          <ThemeToggle />
          <Button variant="ghost" size="sm" asChild>
            <Link href="/login">Đăng nhập</Link>
          </Button>
          <Button size="sm" asChild>
            <Link href="/register">Đăng ký</Link>
          </Button>
        </div>
      </div>
    </header>
  );
}
