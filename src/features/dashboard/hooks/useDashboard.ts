import { useQuery } from '@tanstack/react-query';
import { dashboardService } from '../services/dashboard.service';
import { queryKeys } from '../../../shared/services/query-keys';
export const useDashboard = () =>
  useQuery({ queryKey: queryKeys.dashboard, queryFn: dashboardService.resumen });
