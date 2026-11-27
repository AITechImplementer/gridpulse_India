export declare class CreateVehicleDto {
    make: string;
    model: string;
    batteryCapacityKwh: number;
    maxChargeRateKw: number;
}
export declare class UpdateVehicleDto {
    make?: string;
    model?: string;
    batteryCapacityKwh?: number;
    maxChargeRateKw?: number;
}
export declare class VehicleResponseDto {
    id: string;
    make: string;
    model: string;
    batteryCapacityKwh: number;
    maxChargeRateKw: number;
    createdAt: string;
    updatedAt?: string;
}
export declare class VehicleListResponseDto {
    vehicles: VehicleResponseDto[];
}
export declare class VehicleDeleteResponseDto {
    success: boolean;
}
