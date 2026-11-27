"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.HeatmapService = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("../prisma/prisma.service");
const redis_service_1 = require("../redis/redis.service");
let HeatmapService = class HeatmapService {
    prisma;
    redis;
    constructor(prisma, redis) {
        this.prisma = prisma;
        this.redis = redis;
    }
    async getHeatmap() {
        const cached = await this.redis.get('heatmap:current');
        if (cached) {
            try {
                return JSON.parse(cached);
            }
            catch { }
        }
        const regions = await this.prisma.gridRegion.findMany();
        const result = [];
        for (const region of regions) {
            const latest = await this.prisma.carbonIntensity.findFirst({
                where: { regionCode: region.code },
                orderBy: { timestamp: 'desc' },
            });
            result.push({
                regionCode: region.code, name: region.name,
                lat: region.lat, lon: region.lon,
                intensityGco2Kwh: latest?.intensityGco2Kwh ?? 0,
                geojsonBoundary: region.geojsonBoundary,
                updatedAt: latest?.timestamp?.toISOString() ?? new Date().toISOString(),
            });
        }
        const response = { regions: result };
        await this.redis.set('heatmap:current', JSON.stringify(response), 300);
        return response;
    }
    async getHeatmapHistory(timestamp) {
        const ts = new Date(timestamp);
        const regions = await this.prisma.gridRegion.findMany();
        const result = [];
        for (const region of regions) {
            const closest = await this.prisma.carbonIntensity.findFirst({
                where: { regionCode: region.code, timestamp: { lte: ts } },
                orderBy: { timestamp: 'desc' },
            });
            result.push({
                regionCode: region.code, name: region.name,
                lat: region.lat, lon: region.lon,
                intensityGco2Kwh: closest?.intensityGco2Kwh ?? 0,
                geojsonBoundary: region.geojsonBoundary,
            });
        }
        return { regions: result, timestamp: ts.toISOString() };
    }
};
exports.HeatmapService = HeatmapService;
exports.HeatmapService = HeatmapService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService, redis_service_1.RedisService])
], HeatmapService);
//# sourceMappingURL=heatmap.service.js.map