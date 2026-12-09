'use client';

import { useQuery } from '@tanstack/react-query';
import { getHealthStatus, healthKeys } from '../api/get-health';

export function useHealthStatus() {
  return useQuery({
    queryKey: healthKeys.status(),
    queryFn: getHealthStatus,
    retry: false,
  });
}
