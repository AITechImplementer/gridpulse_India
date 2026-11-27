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
var SchedulesService_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.SchedulesService = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("../prisma/prisma.service");
const carbon_service_1 = require("../carbon/carbon.service");
let SchedulesService = SchedulesService_1 = class SchedulesService {
    prisma;
    carbonService;
    logger = new common_1.Logger(SchedulesService_1.name);
    constructor(prisma, carbonService) {
        this.prisma = prisma;
        this.carbonService = carbonService;
    }
    formatSchedule(s) {
        const vehicleName = s.vehicle ? `${s.vehicle.make} ${s.vehicle.model}` : null;
        return {
            id: s.id,
            vehicleId: s.vehicleId,
            vehicleName,
            regionCode: s.regionCode,
            currentSoc: s.currentSoc,
            targetSoc: s.targetSoc,
            deadline: s.deadline?.toISOString?.() ?? String(s.deadline),
            intervals: s.intervals,
            carbonSavedGrams: s.carbonSavedGrams,
            immediateChargingCarbonGrams: s.immediateChargingCarbonGrams,
            status: s.status,
            isMockForecast: s.isMockForecast,
            createdAt: s.createdAt?.toISOString?.() ?? String(s.createdAt),
            updatedAt: s.updatedAt?.toISOString?.() ?? String(s.updatedAt),
        };
    }
    async create(userId, dto) {
        const vehicle = await this.prisma.vehicle.findUnique({ where: { id: dto.vehicleId } });
        if (!vehicle)
            throw new common_1.NotFoundException('Vehicle not found');
        if (vehicle.userId !== userId)
            throw new common_1.ForbiddenException('Not your vehicle');
        const region = await this.prisma.gridRegion.findUnique({ where: { code: dto.regionCode.toUpperCase() } });
        if (!region)
            throw new common_1.BadRequestException('Invalid region code');
        if (dto.targetSoc <= dto.currentSoc)
            throw new common_1.BadRequestException('targetSoc must be greater than currentSoc');
        const deadline = new Date(dto.deadline);
        const now = new Date();
        if (deadline <= now)
            throw new common_1.BadRequestException('Deadline must be in the future');
        if (deadline.getTime() - now.getTime() > 48 * 60 * 60 * 1000) {
            throw new common_1.BadRequestException('Deadline must be within 48 hours');
        }
        const forecast = await this.carbonService.getForecast(dto.regionCode.toUpperCase());
        const isMock = forecast.isMockData;
        const requiredEnergy = vehicle.batteryCapacityKwh * (dto.targetSoc - dto.currentSoc) / 100;
        const maxChargeRateKw = vehicle.maxChargeRateKw;
        const SLOT_MS = 30 * 60 * 1000;
        const firstStart = Math.ceil(now.getTime() / SLOT_MS) * SLOT_MS;
        const eligible = (forecast.forecastPoints ?? [])
            .map((fp) => ({
            start: new Date(fp.timestamp),
            end: new Date(new Date(fp.timestamp).getTime() + SLOT_MS),
            intensityGco2Kwh: Number(fp.intensityGco2Kwh),
        }))
            .filter((s) => s.start.getTime() >= firstStart && s.end.getTime() <= deadline.getTime())
            .sort((a, b) => a.start.getTime() - b.start.getTime());
        const perSlotKwh = maxChargeRateKw * 0.5;
        const needed = perSlotKwh > 0 ? Math.ceil(requiredEnergy / perSlotKwh - 1e-9) : Infinity;
        if (needed > eligible.length) {
            return { feasible: false, reason: 'Not enough time to reach target SoC before the deadline. Try extending the deadline or lowering the target SoC.' };
        }
        const allocate = (chosen) => {
            const ordered = [...chosen].sort((a, b) => a.start.getTime() - b.start.getTime());
            let remaining = requiredEnergy;
            return ordered.map((slot) => {
                const kwh = Math.min(perSlotKwh, remaining);
                remaining -= kwh;
                return {
                    start: slot.start.toISOString(),
                    end: slot.end.toISOString(),
                    estimatedKwh: Math.round(kwh * 100) / 100,
                    estimatedCarbonGrams: Math.round(kwh * slot.intensityGco2Kwh * 100) / 100,
                    intensityGco2Kwh: slot.intensityGco2Kwh,
                };
            });
        };
        const baselineSlots = allocate(eligible.slice(0, needed));
        const greenest = [...eligible]
            .sort((a, b) => a.intensityGco2Kwh - b.intensityGco2Kwh || a.start.getTime() - b.start.getTime())
            .slice(0, needed);
        const selectedSlots = allocate(greenest);
        const immediateCarbon = baselineSlots.reduce((sum, s) => sum + s.estimatedCarbonGrams, 0);
        const optimizedCarbon = selectedSlots.reduce((sum, s) => sum + s.estimatedCarbonGrams, 0);
        const carbonSaved = Math.max(0, Math.round((immediateCarbon - optimizedCarbon) * 100) / 100);
        const schedule = await this.prisma.chargingSchedule.create({
            data: {
                userId,
                vehicleId: dto.vehicleId,
                regionCode: dto.regionCode.toUpperCase(),
                currentSoc: dto.currentSoc,
                targetSoc: dto.targetSoc,
                deadline,
                intervals: selectedSlots,
                carbonSavedGrams: carbonSaved,
                immediateChargingCarbonGrams: Math.round(immediateCarbon * 100) / 100,
                isMockForecast: isMock,
            },
            include: { vehicle: true },
        });
        return this.formatSchedule(schedule);
    }
    async list(userId, status, page = 1, limit = 20) {
        const where = { userId };
        if (status)
            where.status = status;
        const [items, total] = await Promise.all([
            this.prisma.chargingSchedule.findMany({
                where, include: { vehicle: true },
                orderBy: { createdAt: 'desc' },
                skip: (page - 1) * limit, take: limit,
            }),
            this.prisma.chargingSchedule.count({ where }),
        ]);
        return {
            items: items.map(s => this.formatSchedule(s)),
            total, page, totalPages: Math.ceil(total / limit),
        };
    }
    async getById(userId, id) {
        const s = await this.prisma.chargingSchedule.findUnique({
            where: { id }, include: { vehicle: true },
        });
        if (!s)
            throw new common_1.NotFoundException('Schedule not found');
        if (s.userId !== userId)
            throw new common_1.ForbiddenException('Not your schedule');
        return this.formatSchedule(s);
    }
    async cancel(userId, id) {
        const s = await this.prisma.chargingSchedule.findUnique({ where: { id } });
        if (!s)
            throw new common_1.NotFoundException('Schedule not found');
        if (s.userId !== userId)
            throw new common_1.ForbiddenException('Not your schedule');
        if (s.status === 'completed' || s.status === 'cancelled') {
            throw new common_1.BadRequestException('Schedule already ' + s.status);
        }
        const updated = await this.prisma.chargingSchedule.update({
            where: { id }, data: { status: 'cancelled' },
        });
        return { id: updated.id, status: updated.status, updatedAt: updated.updatedAt.toISOString() };
    }
    async complete(userId, id) {
        const s = await this.prisma.chargingSchedule.findUnique({ where: { id }, include: { vehicle: true } });
        if (!s)
            throw new common_1.NotFoundException('Schedule not found');
        if (s.userId !== userId)
            throw new common_1.ForbiddenException('Not your schedule');
        if (s.status === 'completed')
            throw new common_1.BadRequestException('Schedule already completed');
        if (s.status === 'cancelled')
            throw new common_1.BadRequestException('Schedule is cancelled');
        const intervals = s.intervals ?? [];
        const startTime = intervals.length > 0 ? new Date(intervals[0].start) : new Date();
        const endTime = intervals.length > 0 ? new Date(intervals[intervals.length - 1].end) : new Date();
        const totalKwh = intervals.reduce((sum, i) => sum + (i.estimatedKwh ?? 0), 0);
        const session = await this.prisma.chargingSession.create({
            data: {
                scheduleId: id,
                userId,
                startTime,
                endTime,
                energyDeliveredKwh: Math.round(totalKwh * 100) / 100,
                carbonSavedGrams: s.carbonSavedGrams,
            },
        });
        const updated = await this.prisma.chargingSchedule.update({
            where: { id }, data: { status: 'completed' },
        });
        return { id: updated.id, status: updated.status, sessionId: session.id, updatedAt: updated.updatedAt.toISOString() };
    }
};
exports.SchedulesService = SchedulesService;
exports.SchedulesService = SchedulesService = SchedulesService_1 = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService,
        carbon_service_1.CarbonService])
], SchedulesService);
//# sourceMappingURL=schedules.service.js.map