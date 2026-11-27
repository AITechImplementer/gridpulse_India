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
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
var CarbonService_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.CarbonService = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("../prisma/prisma.service");
const redis_service_1 = require("../redis/redis.service");
const axios_1 = __importDefault(require("axios"));
const EMISSION_FACTORS = {
    solar: 20, wind: 11, hydro: 24, nuclear: 12,
    coal: 1000, gas: 450, biomass: 230, imports: 500,
};
let CarbonService = CarbonService_1 = class CarbonService {
    prisma;
    redis;
    logger = new common_1.Logger(CarbonService_1.name);
    constructor(prisma, redis) {
        this.prisma = prisma;
        this.redis = redis;
    }
    computeIntensity(mix) {
        let intensity = 0;
        for (const [fuel, pct] of Object.entries(mix)) {
            intensity += (pct / 100) * (EMISSION_FACTORS[fuel] ?? 500);
        }
        return Math.round(intensity * 10) / 10;
    }
    generateMockMix(hourIST, regionCode) {
        const h = ((hourIST % 24) + 24) % 24;
        const solarMultiplier = regionCode === 'WR' ? 1.3 : regionCode === 'SR' ? 1.2 : regionCode === 'NER' ? 0.7 : 1.0;
        const solarBase = h >= 6 && h <= 18 ? Math.sin(((h - 6) / 12) * Math.PI) * 25 * solarMultiplier : 0;
        const windBase = 8 + Math.random() * 8;
        const hydroBase = (regionCode === 'NER' ? 15 : 10) + Math.random() * 5;
        const nuclearBase = (regionCode === 'SR' ? 5 : 3) + Math.random() * 2;
        const gasBase = 3 + Math.random() * 4;
        const biomassBase = 2 + Math.random() * 3;
        const importsBase = 1 + Math.random() * 2;
        const total = solarBase + windBase + hydroBase + nuclearBase + gasBase + biomassBase + importsBase;
        const coalBase = 100 - total;
        const mix = {
            solar: Math.round(solarBase * 10) / 10,
            wind: Math.round(windBase * 10) / 10,
            hydro: Math.round(hydroBase * 10) / 10,
            nuclear: Math.round(nuclearBase * 10) / 10,
            coal: Math.round(Math.max(0, coalBase) * 10) / 10,
            gas: Math.round(gasBase * 10) / 10,
            biomass: Math.round(biomassBase * 10) / 10,
            imports: Math.round(importsBase * 10) / 10,
        };
        const sum = Object.values(mix).reduce((a, b) => a + b, 0);
        if (Math.abs(sum - 100) > 0.01) {
            mix.coal = Math.round((mix.coal + (100 - sum)) * 10) / 10;
        }
        return mix;
    }
    async getAllCurrentIntensities() {
        const cached = await this.redis.get('heatmap:current');
        if (cached) {
            try {
                const parsed = JSON.parse(cached);
                return { regions: parsed.regions?.map((r) => ({
                        regionCode: r.regionCode, name: r.name,
                        intensityGco2Kwh: r.intensityGco2Kwh, updatedAt: r.updatedAt,
                    })) ?? [] };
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
                intensityGco2Kwh: latest?.intensityGco2Kwh ?? 0,
                updatedAt: latest?.timestamp?.toISOString() ?? new Date().toISOString(),
            });
        }
        return { regions: result };
    }
    async getCurrentForRegion(regionCode) {
        const cached = await this.redis.get(`carbon:current:${regionCode}`);
        if (cached) {
            try {
                return JSON.parse(cached);
            }
            catch { }
        }
        const region = await this.prisma.gridRegion.findUnique({ where: { code: regionCode } });
        if (!region)
            throw new common_1.NotFoundException('Region not found');
        const latest = await this.prisma.carbonIntensity.findFirst({
            where: { regionCode },
            orderBy: { timestamp: 'desc' },
        });
        const result = {
            regionCode: region.code, name: region.name,
            intensityGco2Kwh: latest?.intensityGco2Kwh ?? 0,
            generationMix: latest?.generationMix ?? { solar: 0, wind: 0, hydro: 0, nuclear: 0, coal: 0, gas: 0, biomass: 0, imports: 0 },
            updatedAt: latest?.timestamp?.toISOString() ?? new Date().toISOString(),
        };
        await this.redis.set(`carbon:current:${regionCode}`, JSON.stringify(result), 300);
        return result;
    }
    async getHistory(regionCode, from, to) {
        const region = await this.prisma.gridRegion.findUnique({ where: { code: regionCode } });
        if (!region)
            throw new common_1.NotFoundException('Region not found');
        const fromDate = from ? new Date(from) : new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);
        const toDate = to ? new Date(to) : new Date();
        const records = await this.prisma.carbonIntensity.findMany({
            where: { regionCode, timestamp: { gte: fromDate, lte: toDate } },
            orderBy: { timestamp: 'asc' },
            take: 2000,
        });
        return {
            regionCode,
            dataPoints: records.map(r => ({
                timestamp: r.timestamp.toISOString(),
                intensityGco2Kwh: r.intensityGco2Kwh,
            })),
        };
    }
    async getForecast(regionCode) {
        const region = await this.prisma.gridRegion.findUnique({ where: { code: regionCode } });
        if (!region)
            throw new common_1.NotFoundException('Region not found');
        const cached = await this.redis.get(`carbon:forecast:${regionCode}`);
        if (cached) {
            try {
                return JSON.parse(cached);
            }
            catch { }
        }
        const mlUrl = process.env.ML_SERVICE_URL;
        if (mlUrl) {
            try {
                const resp = await axios_1.default.post(new URL('/predict', mlUrl).toString(), {
                    regionCode, windowHours: 48,
                }, { timeout: 5000 });
                if (resp.data?.forecastPoints) {
                    const result = { regionCode, forecastPoints: resp.data.forecastPoints, generatedAt: new Date().toISOString(), isMockData: false };
                    await this.redis.set(`carbon:forecast:${regionCode}`, JSON.stringify(result), 1800);
                    return result;
                }
            }
            catch (e) {
                this.logger.warn(`ML service unavailable: ${e?.message}`);
            }
        }
        const now = new Date();
        const forecastPoints = [];
        for (let i = 0; i < 96; i++) {
            const ts = new Date(now.getTime() + i * 30 * 60 * 1000);
            const hourIST = (ts.getUTCHours() + 5.5) % 24;
            const mix = this.generateMockMix(hourIST, regionCode);
            forecastPoints.push({
                timestamp: ts.toISOString(),
                intensityGco2Kwh: this.computeIntensity(mix),
            });
        }
        const result = { regionCode, forecastPoints, generatedAt: now.toISOString(), isMockData: true };
        await this.redis.set(`carbon:forecast:${regionCode}`, JSON.stringify(result), 1800);
        return result;
    }
    async getGenerationMix(regionCode) {
        const region = await this.prisma.gridRegion.findUnique({ where: { code: regionCode } });
        if (!region)
            throw new common_1.NotFoundException('Region not found');
        const latest = await this.prisma.carbonIntensity.findFirst({
            where: { regionCode },
            orderBy: { timestamp: 'desc' },
        });
        return {
            regionCode,
            mix: latest?.generationMix ?? { solar: 0, wind: 0, hydro: 0, nuclear: 0, coal: 0, gas: 0, biomass: 0, imports: 0 },
            updatedAt: latest?.timestamp?.toISOString() ?? new Date().toISOString(),
        };
    }
};
exports.CarbonService = CarbonService;
exports.CarbonService = CarbonService = CarbonService_1 = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService,
        redis_service_1.RedisService])
], CarbonService);
//# sourceMappingURL=carbon.service.js.map