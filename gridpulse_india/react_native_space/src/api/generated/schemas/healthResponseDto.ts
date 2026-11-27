// @ts-nocheck
import type { DataSourceStatusDto } from './dataSourceStatusDto';

export interface HealthResponseDto {
  apiUptime: string;
  dataSources: DataSourceStatusDto[];
  /** @nullable */
  lastCronRunAt: string | null;
}
