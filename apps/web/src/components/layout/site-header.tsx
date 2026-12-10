'use client';

import { Role } from '@moviehub/shared';
import { Film, LogOut, MessageSquare, MessagesSquare, Shield, User, Wrench } from 'lucide-react';
import Link from 'next/link';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Skeleton } from '@/components/ui/skeleton';
import { useLogoutMutation } from '@/features/auth/hooks/use-auth-mutations';
import { useAuth } from '@/providers/auth-provider';
import { ThemeToggle } from './theme-toggle';

export function SiteHeader() {
  const { user, isLoading } = useAuth();
  const logoutMutation = useLogoutMutation();

  return (
    <header className="sticky top-0 z-40 border-b bg-background/95 backdrop-blur">
      <div className="container flex h-16 items-center justify-between gap-4">
        <div className="flex items-center gap-6">
          <Link href="/" className="flex items-center gap-2 font-bold tracking-tight">
            <Film className="h-5 w-5 text-primary" />
            <span className="text-lg">MovieHub</span>
          </Link>
          <nav className="hidden items-center gap-4 text-sm text-muted-foreground md:flex">
            <Link href="/movies" className="transition-colors hover:text-foreground">
              Kho Phim
            </Link>
            <Link href="/franchises" className="transition-colors hover:text-foreground">
              Franchise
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
          {isLoading ? (
            <Skeleton className="h-9 w-28" />
          ) : user ? (
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="outline" size="sm" className="gap-2">
                  <User className="h-4 w-4" />
                  <span className="max-w-[120px] truncate">{user.displayName}</span>
                  {!user.isEmailVerified ? (
                    <Badge variant="destructive" className="px-1.5 py-0 text-[10px]">
                      Chưa xác thực
                    </Badge>
                  ) : null}
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-56">
                <div className="px-2 py-1.5 text-xs text-muted-foreground">
                  <div className="font-medium text-foreground">@{user.username}</div>
                  <div className="truncate">{user.email}</div>
                </div>
                <DropdownMenuSeparator />
                <DropdownMenuItem asChild>
                  <Link href="/profile">
                    <User className="h-4 w-4" />
                    Hồ sơ cá nhân
                  </Link>
                </DropdownMenuItem>
                {user.role === Role.ADMIN ? (
                  <DropdownMenuItem asChild>
                    <Link href="/admin">
                      <Wrench className="h-4 w-4" />
                      Quản trị Admin
                    </Link>
                  </DropdownMenuItem>
                ) : null}
                {user.role === Role.ADMIN || user.role === Role.MODERATOR ? (
                  <DropdownMenuItem asChild>
                    <Link href="/moderation">
                      <Shield className="h-4 w-4" />
                      Kiểm duyệt
                    </Link>
                  </DropdownMenuItem>
                ) : null}
                <DropdownMenuSeparator />
                <DropdownMenuItem
                  onClick={() => logoutMutation.mutate()}
                  disabled={logoutMutation.isPending}
                >
                  <LogOut className="h-4 w-4" />
                  Đăng xuất
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          ) : (
            <>
              <Button variant="ghost" size="sm" asChild>
                <Link href="/login">Đăng nhập</Link>
              </Button>
              <Button size="sm" asChild>
                <Link href="/register">Đăng ký</Link>
              </Button>
            </>
          )}
        </div>
      </div>
    </header>
  );
}
