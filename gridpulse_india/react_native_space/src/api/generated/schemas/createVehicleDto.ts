// @ts-nocheck

export interface CreateVehicleDto {
  make: string;
  model: string;
  /**
     * @minimum 1
     * @maximum 200
     */
  batteryCapacityKwh: number;
  /**
     * @minimum 1
     * @maximum 350
     */
  maxChargeRateKw: number;
}
