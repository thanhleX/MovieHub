import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';

export default function AdminDashboardPage() {
  return (
    <div className="container py-10">
      <Card>
        <CardHeader>
          <CardTitle>Admin Dashboard</CardTitle>
          <CardDescription>
            Khu vực quản lý Franchise, Phim, Series/Season/Episode và người dùng (triển khai từ Phase 2).
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Button variant="outline" asChild>
            <Link href="/">Quay về trang chủ</Link>
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}
