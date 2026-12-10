import { Suspense } from 'react';
import { Skeleton } from '@/components/ui/skeleton';
import { ResetPasswordForm } from '@/features/auth/components/reset-password-form';

export default function ResetPasswordPage() {
  return (
    <div className="container flex min-h-screen items-center justify-center py-10">
      <Suspense fallback={<Skeleton className="h-80 w-full max-w-md" />}>
        <ResetPasswordForm />
      </Suspense>
    </div>
  );
}
