import { PrismaService } from '../prisma/prisma.service';
import { CreateVehicleDto, UpdateVehicleDto } from './dto/vehicle.dto';
export declare class VehiclesService {
    private prisma;
    constructor(prisma: PrismaService);
    private format;
    list(userId: string): Promise<{
        vehicles: {
            id: any;
            make: any;
            model: any;
            batteryCapacityKwh: any;
            maxChargeRateKw: any;
            createdAt: any;
            updatedAt: any;
        }[];
    }>;
    create(userId: string, dto: CreateVehicleDto): Promise<{
        id: any;
        make: any;
        model: any;
        batteryCapacityKwh: any;
        maxChargeRateKw: any;
        createdAt: any;
        updatedAt: any;
    }>;
    update(userId: string, id: string, dto: UpdateVehicleDto): Promise<{
        id: any;
        make: any;
        model: any;
        batteryCapacityKwh: any;
        maxChargeRateKw: any;
        createdAt: any;
        updatedAt: any;
    }>;
    remove(userId: string, id: string): Promise<{
        success: boolean;
    }>;
}
