import { PrismaService } from '../prisma/prisma.service';
export declare class DashboardService {
    private prisma;
    constructor(prisma: PrismaService);
    getSessions(userId: string, page?: number, limit?: number): Promise<{
        items: {
            id: string;
            scheduleId: string;
            regionCode: string;
            vehicleName: string | null;
            startTime: string;
            endTime: string;
            energyDeliveredKwh: number;
            carbonSavedGrams: number;
            createdAt: string;
        }[];
        total: number;
        page: number;
        totalPages: number;
    }>;
    getSavings(userId: string): Promise<{
        totalCarbonSavedGrams: number;
        totalSessions: number;
        totalEnergyKwh: number;
        averageSavingsPerSession: number;
    }>;
    getTimeline(userId: string, from?: string, to?: string): Promise<{
        dataPoints: {
            date: string;
            cumulativeCarbonSavedGrams: number;
        }[];
    }>;
}
