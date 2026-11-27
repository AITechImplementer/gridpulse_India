import { PrismaService } from '../prisma/prisma.service';
import { RedisService } from '../redis/redis.service';
import { CarbonService } from '../carbon/carbon.service';
export declare class CronService {
    private prisma;
    private redis;
    private carbonService;
    private readonly logger;
    constructor(prisma: PrismaService, redis: RedisService, carbonService: CarbonService);
    runDataIngestion(): Promise<{
        success: boolean;
        message: string;
        regionsUpdated: number;
        timestamp: string;
    }>;
    runNotificationScanner(): Promise<{
        success: boolean;
        notificationsSent: number;
        timestamp: string;
    }>;
}
