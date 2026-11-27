import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class DashboardService {
  constructor(private prisma: PrismaService) {}

  async getSessions(userId: string, page = 1, limit = 20) {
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

  async getSavings(userId: string) {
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

  async getTimeline(userId: string, from?: string, to?: string) {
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
}
