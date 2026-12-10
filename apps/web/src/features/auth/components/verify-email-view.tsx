'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { ResendVerificationInput, resendVerificationSchema } from '@moviehub/shared';
import { CheckCircle2, Loader2, MailCheck, XCircle } from 'lucide-react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { useEffect, useRef } from 'react';
import { useForm } from 'react-hook-form';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { useResendVerificationMutation, useVerifyEmailMutation } from '../hooks/use-auth-mutations';

export function VerifyEmailView() {
  const searchParams = useSearchParams();
  const token = searchParams.get('token');
  const triggeredRef = useRef(false);

  const verifyMutation = useVerifyEmailMutation();
  const resendMutation = useResendVerificationMutation();

  useEffect(() => {
    if (token && !triggeredRef.current) {
      triggeredRef.current = true;
      verifyMutation.mutate({ token });
    }
  }, [token, verifyMutation]);

  const form = useForm<ResendVerificationInput>({
    resolver: zodResolver(resendVerificationSchema),
    defaultValues: { email: '' },
  });

  const onResend = (values: ResendVerificationInput) => {
    resendMutation.mutate(values);
  };

  return (
    <Card className="w-full max-w-md">
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-2xl">
          <MailCheck className="h-6 w-6 text-primary" />
          Xác thực email
        </CardTitle>
        <CardDescription>
          Kích hoạt đầy đủ quyền đăng bài, bình luận và nhắn tin trên MovieHub.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        {token ? (
          verifyMutation.isPending ? (
            <div className="flex items-center gap-2 rounded-md border p-4 text-sm">
              <Loader2 className="h-4 w-4 animate-spin text-primary" />
              Đang xác thực mã email...
            </div>
          ) : verifyMutation.isSuccess ? (
            <div className="space-y-3 rounded-md border border-emerald-500/30 bg-emerald-500/10 p-4 text-sm">
              <div className="flex items-center gap-2 font-medium text-emerald-600 dark:text-emerald-400">
                <CheckCircle2 className="h-4 w-4" />
                Email của bạn đã được xác thực thành công!
              </div>
              <Button asChild size="sm">
                <Link href="/">Về trang chủ</Link>
              </Button>
            </div>
          ) : verifyMutation.isError ? (
            <div className="flex items-center gap-2 rounded-md border border-destructive/30 bg-destructive/10 p-4 text-sm text-destructive">
              <XCircle className="h-4 w-4 shrink-0" />
              <span>
                {verifyMutation.error instanceof Error
                  ? verifyMutation.error.message
                  : 'Liên kết xác thực không hợp lệ hoặc đã hết hạn.'}
              </span>
            </div>
          ) : null
        ) : null}

        <div className="space-y-3 border-t pt-4">
          <p className="text-sm text-muted-foreground">
            Chưa nhận được email hoặc liên kết đã hết hạn? Nhập email để gửi lại:
          </p>
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onResend)} className="space-y-3">
              <FormField
                control={form.control}
                name="email"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Email</FormLabel>
                    <FormControl>
                      <Input placeholder="name@example.com" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <Button
                type="submit"
                variant="outline"
                className="w-full"
                disabled={resendMutation.isPending}
              >
                {resendMutation.isPending ? 'Đang gửi...' : 'Gửi lại email xác thực'}
              </Button>
            </form>
          </Form>
        </div>
      </CardContent>
    </Card>
  );
}
