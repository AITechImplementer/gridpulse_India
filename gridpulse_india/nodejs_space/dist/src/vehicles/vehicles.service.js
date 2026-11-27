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
exports.VehiclesService = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("../prisma/prisma.service");
let VehiclesService = class VehiclesService {
    prisma;
    constructor(prisma) {
        this.prisma = prisma;
    }
    format(v) {
        return {
            id: v.id, make: v.make, model: v.model,
            batteryCapacityKwh: v.batteryCapacityKwh,
            maxChargeRateKw: v.maxChargeRateKw,
            createdAt: v.createdAt?.toISOString?.() ?? String(v.createdAt),
            updatedAt: v.updatedAt?.toISOString?.() ?? String(v.updatedAt),
        };
    }
    async list(userId) {
        const vehicles = await this.prisma.vehicle.findMany({ where: { userId }, orderBy: { createdAt: 'desc' } });
        return { vehicles: vehicles.map(v => this.format(v)) };
    }
    async create(userId, dto) {
        const vehicle = await this.prisma.vehicle.create({
            data: { userId, make: dto.make, model: dto.model, batteryCapacityKwh: dto.batteryCapacityKwh, maxChargeRateKw: dto.maxChargeRateKw },
        });
        return this.format(vehicle);
    }
    async update(userId, id, dto) {
        const vehicle = await this.prisma.vehicle.findUnique({ where: { id } });
        if (!vehicle)
            throw new common_1.NotFoundException('Vehicle not found');
        if (vehicle.userId !== userId)
            throw new common_1.ForbiddenException('Not your vehicle');
        const updated = await this.prisma.vehicle.update({ where: { id }, data: { ...dto } });
        return this.format(updated);
    }
    async remove(userId, id) {
        const vehicle = await this.prisma.vehicle.findUnique({ where: { id } });
        if (!vehicle)
            throw new common_1.NotFoundException('Vehicle not found');
        if (vehicle.userId !== userId)
            throw new common_1.ForbiddenException('Not your vehicle');
        await this.prisma.vehicle.delete({ where: { id } });
        return { success: true };
    }
};
exports.VehiclesService = VehiclesService;
exports.VehiclesService = VehiclesService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService])
], VehiclesService);
//# sourceMappingURL=vehicles.service.js.map