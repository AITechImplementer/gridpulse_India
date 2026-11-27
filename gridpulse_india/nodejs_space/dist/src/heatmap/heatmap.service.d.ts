import { PrismaService } from '../prisma/prisma.service';
import { RedisService } from '../redis/redis.service';
export declare class HeatmapService {
    private prisma;
    private redis;
    constructor(prisma: PrismaService, redis: RedisService);
    getHeatmap(): Promise<any>;
    getHeatmapHistory(timestamp: string): Promise<{
        regions: {
            regionCode: string;
            name: string;
            lat: number;
            lon: number;
            intensityGco2Kwh: number;
            geojsonBoundary: object;
        }[];
        timestamp: string;
    }>;
}
