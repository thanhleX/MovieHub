import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';

export default function LoginPage() {
  return (
    <div className="container flex min-h-screen items-center justify-center py-10">
      <Card className="w-full max-w-md">
        <CardHeader>
          <CardTitle>Đăng nhập MovieHub</CardTitle>
          <CardDescription>Giao diện xác thực và Google Sign-In sẽ được hoàn thiện ở Phase 1.</CardDescription>
        </CardHeader>
        <CardContent>
          <Button variant="outline" className="w-full" asChild>
            <Link href="/">Quay về trang chủ</Link>
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}
