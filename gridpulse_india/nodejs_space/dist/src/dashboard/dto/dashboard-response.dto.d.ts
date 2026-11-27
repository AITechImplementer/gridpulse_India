export declare class SessionItemDto {
    id: string;
    scheduleId: string;
    regionCode: string | null;
    vehicleName: string | null;
    startTime: string;
    endTime: string;
    energyDeliveredKwh: number;
    carbonSavedGrams: number;
    createdAt: string;
}
export declare class SessionListResponseDto {
    items: SessionItemDto[];
    total: number;
    page: number;
    totalPages: number;
}
export declare class SavingsSummaryDto {
    totalCarbonSavedGrams: number;
    totalSessions: number;
    totalEnergyKwh: number;
    averageSavingsPerSession: number;
}
export declare class TimelinePointDto {
    date: string;
    cumulativeCarbonSavedGrams: number;
}
export declare class TimelineResponseDto {
    dataPoints: TimelinePointDto[];
}
