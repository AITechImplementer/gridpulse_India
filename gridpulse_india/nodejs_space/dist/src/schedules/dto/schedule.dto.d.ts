export declare class CreateScheduleDto {
    vehicleId: string;
    regionCode: string;
    currentSoc: number;
    targetSoc: number;
    deadline: string;
}
export declare class ScheduleIntervalDto {
    start: string;
    end: string;
    estimatedKwh: number;
    estimatedCarbonGrams: number;
    intensityGco2Kwh: number;
}
export declare class ScheduleResponseDto {
    id: string;
    vehicleId: string | null;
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
    updatedAt?: string;
}
export declare class InfeasibleResponseDto {
    feasible: boolean;
    reason: string;
}
export declare class ScheduleListResponseDto {
    items: ScheduleResponseDto[];
    total: number;
    page: number;
    totalPages: number;
}
export declare class CancelResponseDto {
    id: string;
    status: string;
    updatedAt: string;
}
export declare class CompleteResponseDto {
    id: string;
    status: string;
    sessionId?: string;
    updatedAt: string;
}
