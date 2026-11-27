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
exports.DashboardService = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("../prisma/prisma.service");
let DashboardService = class DashboardService {
    prisma;
    constructor(prisma) {
        this.prisma = prisma;
    }
    async getSessions(userId, page = 1, limit = 20) {
        const where = { userId };
        const [items, total] = await Promise.all([
            this.prisma.chargingSession.findMany({
                where,
                include: { schedule: { include: { vehicle: true } } },
                orderBy: { createdAt: 'desc' },
                skip: (page - 1) * limit, take: limit,
            }),
            this.prisma.chargingSession.count({ where }),
        ]);
        return {
            items: items.map(s => ({
                id: s.id,
                scheduleId: s.scheduleId,
                regionCode: s.schedule?.regionCode ?? null,
                vehicleName: s.schedule?.vehicle ? `${s.schedule.vehicle.make} ${s.schedule.vehicle.model}` : null,
                startTime: s.startTime.toISOString(),
                endTime: s.endTime.toISOString(),
                energyDeliveredKwh: s.energyDeliveredKwh,
                carbonSavedGrams: s.carbonSavedGrams,
                createdAt: s.createdAt.toISOString(),
            })),
            total, page, totalPages: Math.ceil(total / limit),
        };
    }
    async getSavings(userId) {
        const sessions = await this.prisma.chargingSession.findMany({ where: { userId } });
        const totalSessions = sessions.length;
        const totalCarbonSavedGrams = sessions.reduce((sum, s) => sum + s.carbonSavedGrams, 0);
        const totalEnergyKwh = sessions.reduce((sum, s) => sum + s.energyDeliveredKwh, 0);
        return {
            totalCarbonSavedGrams: Math.round(totalCarbonSavedGrams * 100) / 100,
            totalSessions,
            totalEnergyKwh: Math.round(totalEnergyKwh * 100) / 100,
            averageSavingsPerSession: totalSessions > 0 ? Math.round((totalCarbonSavedGrams / totalSessions) * 100) / 100 : 0,
        };
    }
    async getTimeline(userId, from, to) {
        const fromDate = from ? new Date(from) : new Date(Date.now() - 90 * 24 * 60 * 60 * 1000);
        const toDate = to ? new Date(to) : new Date();
        const sessions = await this.prisma.chargingSession.findMany({
            where: { userId, createdAt: { gte: fromDate, lte: toDate } },
            orderBy: { createdAt: 'asc' },
        });
        let cumulative = 0;
        const dataPoints = sessions.map(s => {
            cumulative += s.carbonSavedGrams;
            return { date: s.createdAt.toISOString().split('T')[0], cumulativeCarbonSavedGrams: Math.round(cumulative * 100) / 100 };
        });
        return { dataPoints };
    }
};
exports.DashboardService = DashboardService;
exports.DashboardService = DashboardService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService])
], DashboardService);
//# sourceMappingURL=dashboard.service.js.map