import { HealthCheckData } from '@moviehub/shared';
import { apiClient } from '@/lib/api-client';

export const healthKeys = {
  all: ['health'] as const,
  status: () => [...healthKeys.all, 'status'] as const,
};

export async function getHealthStatus(): Promise<HealthCheckData> {
  const res = await apiClient.get<HealthCheckData>('/health');
  return res.data;
}
