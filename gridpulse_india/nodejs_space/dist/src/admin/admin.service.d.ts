import { PrismaService } from '../prisma/prisma.service';
import { RedisService } from '../redis/redis.service';
export declare class AdminService {
    private prisma;
    private redis;
    private readonly logger;
    constructor(prisma: PrismaService, redis: RedisService);
    getUsers(page?: number, limit?: number, search?: string): Promise<{
        items: {
            id: string;
            email: string;
            name: string;
            role: import(".prisma/client").$Enums.Role;
            isActive: boolean;
            vehicleCount: number;
            scheduleCount: number;
            createdAt: string;
        }[];
        total: number;
        page: number;
        totalPages: number;
    }>;
    deactivateUser(adminUserId: string, userId: string): Promise<{
        id: string;
        isActive: boolean;
        updatedAt: string;
    }>;
    activateUser(adminUserId: string, userId: string): Promise<{
        id: string;
        isActive: boolean;
        updatedAt: string;
    }>;
    getHealth(): Promise<{
        apiUptime: string;
        dataSources: {
            name: string;
            status: string;
            lastFetchAt: string | null;
        }[];
        lastCronRunAt: string | null;
    }>;
    triggerRetrain(adminUserId: string): Promise<{
        success: boolean;
        message: string;
        triggeredAt: string;
    }>;
    getAuditLogs(page?: number, limit?: number, action?: string): Promise<{
        items: {
            id: string;
            adminUserName: string | null;
            action: string;
            targetType: string;
            targetId: string;
            details: object;
            createdAt: string;
        }[];
        total: number;
        page: number;
        totalPages: number;
    }>;
}
