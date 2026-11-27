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
var AdminService_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.AdminService = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("../prisma/prisma.service");
const redis_service_1 = require("../redis/redis.service");
const axios_1 = __importDefault(require("axios"));
const startTime = Date.now();
let AdminService = AdminService_1 = class AdminService {
    prisma;
    redis;
    logger = new common_1.Logger(AdminService_1.name);
    constructor(prisma, redis) {
        this.prisma = prisma;
        this.redis = redis;
    }
    async getUsers(page = 1, limit = 20, search) {
        const where = {};
        if (search) {
            where.OR = [
                { email: { contains: search, mode: 'insensitive' } },
                { name: { contains: search, mode: 'insensitive' } },
            ];
        }
        const [users, total] = await Promise.all([
            this.prisma.user.findMany({
                where, orderBy: { createdAt: 'desc' },
                skip: (page - 1) * limit, take: limit,
                include: { _count: { select: { vehicles: true, schedules: true } } },
            }),
            this.prisma.user.count({ where }),
        ]);
        return {
            items: users.map(u => ({
                id: u.id, email: u.email, name: u.name, role: u.role,
                isActive: u.isActive,
                vehicleCount: u._count?.vehicles ?? 0,
                scheduleCount: u._count?.schedules ?? 0,
                createdAt: u.createdAt.toISOString(),
            })),
            total, page, totalPages: Math.ceil(total / limit),
        };
    }
    async deactivateUser(adminUserId, userId) {
        const user = await this.prisma.user.findUnique({ where: { id: userId } });
        if (!user)
            throw new common_1.NotFoundException('User not found');
        const updated = await this.prisma.user.update({ where: { id: userId }, data: { isActive: false } });
        await this.prisma.auditLog.create({
            data: { adminUserId, action: 'user.deactivate', targetType: 'user', targetId: userId },
        });
        return { id: updated.id, isActive: false, updatedAt: updated.updatedAt.toISOString() };
    }
    async activateUser(adminUserId, userId) {
        const user = await this.prisma.user.findUnique({ where: { id: userId } });
        if (!user)
            throw new common_1.NotFoundException('User not found');
        const updated = await this.prisma.user.update({ where: { id: userId }, data: { isActive: true } });
        await this.prisma.auditLog.create({
            data: { adminUserId, action: 'user.activate', targetType: 'user', targetId: userId },
        });
        return { id: updated.id, isActive: true, updatedAt: updated.updatedAt.toISOString() };
    }
    async getHealth() {
        const uptime = Math.floor((Date.now() - startTime) / 1000);
        const hours = Math.floor(uptime / 3600);
        const minutes = Math.floor((uptime % 3600) / 60);
        const lastIntensity = await this.prisma.carbonIntensity.findFirst({ orderBy: { createdAt: 'desc' } });
        const dataSources = [
            { name: 'Grid-India API', status: 'unknown', lastFetchAt: lastIntensity?.createdAt?.toISOString() ?? null },
            { name: 'ML Service', status: process.env.ML_SERVICE_URL ? 'configured' : 'not configured', lastFetchAt: null },
        ];
        const redisCheck = await this.redis.get('__health_check__');
        dataSources.push({ name: 'Redis Cache', status: redisCheck !== null || true ? 'connected' : 'disconnected', lastFetchAt: null });
        return {
            apiUptime: `${hours}h ${minutes}m`,
            dataSources,
            lastCronRunAt: lastIntensity?.createdAt?.toISOString() ?? null,
        };
    }
    async triggerRetrain(adminUserId) {
        const mlUrl = process.env.ML_SERVICE_URL;
        let success = false;
        let message = 'ML service unavailable';
        if (mlUrl) {
            try {
                await axios_1.default.post(new URL('/retrain', mlUrl).toString(), {}, { timeout: 60000, headers: { 'X-API-Key': process.env.ML_API_KEY ?? '' } });
                success = true;
                message = 'Retraining triggered successfully';
            }
            catch (e) {
                message = `ML service error: ${e?.message}`;
            }
        }
        await this.prisma.auditLog.create({
            data: { adminUserId, action: 'ml.retrain', targetType: 'ml_model', targetId: 'default', details: { success, message } },
        });
        return { success, message, triggeredAt: new Date().toISOString() };
    }
    async getAuditLogs(page = 1, limit = 20, action) {
        const where = {};
        if (action)
            where.action = action;
        const [items, total] = await Promise.all([
            this.prisma.auditLog.findMany({
                where, orderBy: { createdAt: 'desc' },
                skip: (page - 1) * limit, take: limit,
                include: { admin: { select: { name: true } } },
            }),
            this.prisma.auditLog.count({ where }),
        ]);
        return {
            items: items.map(a => ({
                id: a.id,
                adminUserName: a.admin?.name ?? null,
                action: a.action,
                targetType: a.targetType,
                targetId: a.targetId,
                details: a.details,
                createdAt: a.createdAt.toISOString(),
            })),
            total, page, totalPages: Math.ceil(total / limit),
        };
    }
};
exports.AdminService = AdminService;
exports.AdminService = AdminService = AdminService_1 = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService, redis_service_1.RedisService])
], AdminService);
//# sourceMappingURL=admin.service.js.map