import { PrismaService } from '../prisma/prisma.service';
import { CarbonService } from '../carbon/carbon.service';
import { CreateScheduleDto } from './dto/schedule.dto';
export declare class SchedulesService {
    private prisma;
    private carbonService;
    private readonly logger;
    constructor(prisma: PrismaService, carbonService: CarbonService);
    private formatSchedule;
    create(userId: string, dto: CreateScheduleDto): Promise<{
        id: any;
        vehicleId: any;
        vehicleName: string | null;
        regionCode: any;
        currentSoc: any;
        targetSoc: any;
        deadline: any;
        intervals: any[];
        carbonSavedGrams: any;
        immediateChargingCarbonGrams: any;
        status: any;
        isMockForecast: any;
        createdAt: any;
        updatedAt: any;
    } | {
        feasible: boolean;
        reason: string;
    }>;
    list(userId: string, status?: string, page?: number, limit?: number): Promise<{
        items: {
            id: any;
            vehicleId: any;
            vehicleName: string | null;
            regionCode: any;
            currentSoc: any;
            targetSoc: any;
            deadline: any;
            intervals: any[];
            carbonSavedGrams: any;
            immediateChargingCarbonGrams: any;
            status: any;
            isMockForecast: any;
            createdAt: any;
            updatedAt: any;
        }[];
        total: number;
        page: number;
        totalPages: number;
    }>;
    getById(userId: string, id: string): Promise<{
        id: any;
        vehicleId: any;
        vehicleName: string | null;
        regionCode: any;
        currentSoc: any;
        targetSoc: any;
        deadline: any;
        intervals: any[];
        carbonSavedGrams: any;
        immediateChargingCarbonGrams: any;
        status: any;
        isMockForecast: any;
        createdAt: any;
        updatedAt: any;
    }>;
    cancel(userId: string, id: string): Promise<{
        id: string;
        status: import(".prisma/client").$Enums.ScheduleStatus;
        updatedAt: string;
    }>;
    complete(userId: string, id: string): Promise<{
        id: string;
        status: import(".prisma/client").$Enums.ScheduleStatus;
        sessionId: string;
        updatedAt: string;
    }>;
}
