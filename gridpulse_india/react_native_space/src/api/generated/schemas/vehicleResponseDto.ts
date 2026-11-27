// @ts-nocheck

export interface VehicleResponseDto {
  id: string;
  make: string;
  model: string;
  batteryCapacityKwh: number;
  maxChargeRateKw: number;
  createdAt: string;
  /** @nullable */
  updatedAt?: string | null;
}
