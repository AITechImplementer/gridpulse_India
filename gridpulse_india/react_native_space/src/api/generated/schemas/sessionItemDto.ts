// @ts-nocheck

export interface SessionItemDto {
  id: string;
  scheduleId: string;
  /** @nullable */
  regionCode: string | null;
  /** @nullable */
  vehicleName: string | null;
  startTime: string;
  endTime: string;
  energyDeliveredKwh: number;
  carbonSavedGrams: number;
  createdAt: string;
}
