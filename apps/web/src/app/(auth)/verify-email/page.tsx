import { Suspense } from 'react';
import { Skeleton } from '@/components/ui/skeleton';
import { VerifyEmailView } from '@/features/auth/components/verify-email-view';

export default function VerifyEmailPage() {
  return (
    <div className="container flex min-h-screen items-center justify-center py-10">
      <Suspense fallback={<Skeleton className="h-80 w-full max-w-md" />}>
        <VerifyEmailView />
      </Suspense>
    </div>
  );
}
