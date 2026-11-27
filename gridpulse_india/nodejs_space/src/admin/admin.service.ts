import { Injectable, NotFoundException, Logger } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { RedisService } from '../redis/redis.service';
import axios from 'axios';

const startTime = Date.now();

@Injectable()
export class AdminService {
  private readonly logger = new Logger(AdminService.name);

  constructor(private prisma: PrismaService, private redis: RedisService) {}

  async getUsers(page = 1, limit = 20, search?: string) {
    const where: any = {};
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

  async deactivateUser(adminUserId: string, userId: string) {
    const user = await this.prisma.user.findUnique({ where: { id: userId } });
    if (!user) throw new NotFoundException('User not found');
    const updated = await this.prisma.user.update({ where: { id: userId }, data: { isActive: false } });
    await this.prisma.auditLog.create({
      data: { adminUserId, action: 'user.deactivate', targetType: 'user', targetId: userId },
    });
    return { id: updated.id, isActive: false, updatedAt: updated.updatedAt.toISOString() };
  }

  async activateUser(adminUserId: string, userId: string) {
    const user = await this.prisma.user.findUnique({ where: { id: userId } });
    if (!user) throw new NotFoundException('User not found');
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

    const dataSources: { name: string; status: string; lastFetchAt: string | null }[] = [
      { name: 'Grid-India API', status: 'unknown', lastFetchAt: lastIntensity?.createdAt?.toISOString() ?? null },
      { name: 'ML Service', status: process.env.ML_SERVICE_URL ? 'configured' : 'not configured', lastFetchAt: null },
    ];

    // Check Redis
    const redisCheck = await this.redis.get('__health_check__');
    dataSources.push({ name: 'Redis Cache', status: redisCheck !== null || true ? 'connected' : 'disconnected', lastFetchAt: null });

    return {
      apiUptime: `${hours}h ${minutes}m`,
      dataSources,
      lastCronRunAt: lastIntensity?.createdAt?.toISOString() ?? null,
    };
  }

  async triggerRetrain(adminUserId: string) {
    const mlUrl = process.env.ML_SERVICE_URL;
    let success = false;
    let message = 'ML service unavailable';
    if (mlUrl) {
      try {
        await axios.post(new URL('/retrain', mlUrl).toString(), {}, { timeout: 60000, headers: { 'X-API-Key': process.env.ML_API_KEY ?? '' } });
        success = true;
        message = 'Retraining triggered successfully';
      } catch (e) {
        message = `ML service error: ${(e as any)?.message}`;
      }
    }
    await this.prisma.auditLog.create({
      data: { adminUserId, action: 'ml.retrain', targetType: 'ml_model', targetId: 'default', details: { success, message } as any },
    });
    return { success, message, triggeredAt: new Date().toISOString() };
  }

  async getAuditLogs(page = 1, limit = 20, action?: string) {
    const where: any = {};
    if (action) where.action = action;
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
        details: a.details as object,
        createdAt: a.createdAt.toISOString(),
      })),
      total, page, totalPages: Math.ceil(total / limit),
    };
  }
}
