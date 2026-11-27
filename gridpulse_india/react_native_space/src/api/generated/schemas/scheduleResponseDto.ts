// @ts-nocheck
import type { ScheduleIntervalDto } from './scheduleIntervalDto';

export interface ScheduleResponseDto {
  id: string;
  /** @nullable */
  vehicleId: string | null;
  /** @nullable */
  vehicleName: string | null;
  regionCode: string;
  currentSoc: number;
  targetSoc: number;
  deadline: string;
  intervals: ScheduleIntervalDto[];
  carbonSavedGrams: number;
  immediateChargingCarbonGrams: number;
  status: string;
  isMockForecast: boolean;
  createdAt: string;
  /** @nullable */
  updatedAt?: string | null;
}
