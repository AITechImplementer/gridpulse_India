// @ts-nocheck

export interface CreateScheduleDto {
  vehicleId: string;
  regionCode: string;
  /**
     * @minimum 0
     * @maximum 99
     */
  currentSoc: number;
  /**
     * @minimum 1
     * @maximum 100
     */
  targetSoc: number;
  deadline: string;
}
