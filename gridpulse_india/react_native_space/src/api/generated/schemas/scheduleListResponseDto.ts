// @ts-nocheck
import type { ScheduleResponseDto } from './scheduleResponseDto';

export interface ScheduleListResponseDto {
  items: ScheduleResponseDto[];
  total: number;
  page: number;
  totalPages: number;
}
