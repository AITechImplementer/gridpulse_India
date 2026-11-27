import { PrismaService } from '../prisma/prisma.service';
import { RedisService } from '../redis/redis.service';
export declare class CarbonService {
    private prisma;
    private redis;
    private readonly logger;
    constructor(prisma: PrismaService, redis: RedisService);
    computeIntensity(mix: Record<string, number>): number;
    generateMockMix(hourIST: number, regionCode: string): Record<string, number>;
    getAllCurrentIntensities(): Promise<{
        regions: any;
    }>;
    getCurrentForRegion(regionCode: string): Promise<any>;
    getHistory(regionCode: string, from?: string, to?: string): Promise<{
        regionCode: string;
        dataPoints: {
            timestamp: string;
            intensityGco2Kwh: number;
        }[];
    }>;
    getForecast(regionCode: string): Promise<any>;
    getGenerationMix(regionCode: string): Promise<{
        regionCode: string;
        mix: any;
        updatedAt: string;
    }>;
}
