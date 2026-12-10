'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { UpdateProfileInput, updateProfileSchema } from '@moviehub/shared';
import Link from 'next/link';
import { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Skeleton } from '@/components/ui/skeleton';
import { useAuth } from '@/providers/auth-provider';
import {
  useResendVerificationMutation,
  useUpdateProfileMutation,
} from '../hooks/use-auth-mutations';

export function ProfileCard() {
  const { user, isLoading } = useAuth();
  const updateProfile = useUpdateProfileMutation();
  const resendVerification = useResendVerificationMutation();

  const form = useForm<UpdateProfileInput>({
    resolver: zodResolver(updateProfileSchema),
    defaultValues: {
      displayName: user?.displayName ?? '',
      avatarUrl: user?.avatarUrl ?? '',
    },
  });

  useEffect(() => {
    if (user) {
      form.reset({
        displayName: user.displayName,
        avatarUrl: user.avatarUrl ?? '',
      });
    }
  }, [user, form]);

  if (isLoading) {
    return (
      <Card className="mx-auto max-w-xl">
        <CardHeader>
          <Skeleton className="h-6 w-48" />
          <Skeleton className="h-4 w-72" />
        </CardHeader>
        <CardContent className="space-y-3">
          <Skeleton className="h-10 w-full" />
          <Skeleton className="h-10 w-full" />
        </CardContent>
      </Card>
    );
  }

  if (!user) {
    return (
      <Card className="mx-auto max-w-xl">
        <CardHeader>
          <CardTitle>Bạn chưa đăng nhập</CardTitle>
          <CardDescription>Đăng nhập để xem và chỉnh sửa hồ sơ cá nhân.</CardDescription>
        </CardHeader>
        <CardContent>
          <Button asChild>
            <Link href="/login">Đăng nhập ngay</Link>
          </Button>
        </CardContent>
      </Card>
    );
  }

  const onSubmit = (values: UpdateProfileInput) => {
    updateProfile.mutate({
      displayName: values.displayName,
      avatarUrl: values.avatarUrl ? values.avatarUrl : null,
    });
  };

  return (
    <Card className="mx-auto max-w-xl">
      <CardHeader>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <CardTitle className="text-2xl">{user.displayName}</CardTitle>
            <CardDescription>
              @{user.username} · {user.email}
            </CardDescription>
          </div>
          <div className="flex items-center gap-2">
            <Badge variant="outline">{user.role}</Badge>
            <Badge variant={user.isEmailVerified ? 'default' : 'destructive'}>
              {user.isEmailVerified ? 'Đã xác thực email' : 'Chưa xác thực email'}
            </Badge>
          </div>
        </div>
      </CardHeader>
      <CardContent className="space-y-6">
        {!user.isEmailVerified ? (
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-md border border-amber-500/40 bg-amber-500/10 p-3 text-sm">
            <span>Vui lòng xác thực email để đăng bài, bình luận và nhắn tin.</span>
            <Button
              size="sm"
              variant="outline"
              disabled={resendVerification.isPending}
              onClick={() => resendVerification.mutate({ email: user.email })}
            >
              {resendVerification.isPending ? 'Đang gửi...' : 'Gửi lại email xác thực'}
            </Button>
          </div>
        ) : null}

        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            <FormField
              control={form.control}
              name="displayName"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Tên hiển thị</FormLabel>
                  <FormControl>
                    <Input {...field} value={field.value ?? ''} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="avatarUrl"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Avatar URL</FormLabel>
                  <FormControl>
                    <Input
                      placeholder="https://example.com/avatar.jpg"
                      {...field}
                      value={field.value ?? ''}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <Button type="submit" disabled={updateProfile.isPending}>
              {updateProfile.isPending ? 'Đang lưu...' : 'Lưu thay đổi'}
            </Button>
          </form>
        </Form>
      </CardContent>
    </Card>
  );
}
