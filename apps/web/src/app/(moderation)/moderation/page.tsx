import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';

export default function ModerationDashboardPage() {
  return (
    <div className="container py-10">
      <Card>
        <CardHeader>
          <CardTitle>Moderation Dashboard</CardTitle>
          <CardDescription>
            Khu vực xử lý báo cáo vi phạm và xem ModerationLog (triển khai ở Phase 6).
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
