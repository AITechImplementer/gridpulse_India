import { Injectable, NotFoundException, BadRequestException, ForbiddenException, Logger } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CarbonService } from '../carbon/carbon.service';
import { CreateScheduleDto } from './dto/schedule.dto';
import type { Prisma } from '@prisma/client';

@Injectable()
export class SchedulesService {
  private readonly logger = new Logger(SchedulesService.name);

  constructor(
    private prisma: PrismaService,
    private carbonService: CarbonService,
  ) {}

  private formatSchedule(s: any) {
    const vehicleName = s.vehicle ? `${s.vehicle.make} ${s.vehicle.model}` : null;
    return {
      id: s.id,
      vehicleId: s.vehicleId,
      vehicleName,
      regionCode: s.regionCode,
      currentSoc: s.currentSoc,
      targetSoc: s.targetSoc,
      deadline: s.deadline?.toISOString?.() ?? String(s.deadline),
      intervals: s.intervals as any[],
      carbonSavedGrams: s.carbonSavedGrams,
      immediateChargingCarbonGrams: s.immediateChargingCarbonGrams,
      status: s.status,
      isMockForecast: s.isMockForecast,
      createdAt: s.createdAt?.toISOString?.() ?? String(s.createdAt),
      updatedAt: s.updatedAt?.toISOString?.() ?? String(s.updatedAt),
    };
  }

  async create(userId: string, dto: CreateScheduleDto) {
    // Validate vehicle ownership
    const vehicle = await this.prisma.vehicle.findUnique({ where: { id: dto.vehicleId } });
    if (!vehicle) throw new NotFoundException('Vehicle not found');
    if (vehicle.userId !== userId) throw new ForbiddenException('Not your vehicle');

    // Validate region
    const region = await this.prisma.gridRegion.findUnique({ where: { code: dto.regionCode.toUpperCase() } });
    if (!region) throw new BadRequestException('Invalid region code');

    // Validate SoC
    if (dto.targetSoc <= dto.currentSoc) throw new BadRequestException('targetSoc must be greater than currentSoc');

    // Validate deadline
    const deadline = new Date(dto.deadline);
    const now = new Date();
    if (deadline <= now) throw new BadRequestException('Deadline must be in the future');
    if (deadline.getTime() - now.getTime() > 48 * 60 * 60 * 1000) {
      throw new BadRequestException('Deadline must be within 48 hours');
    }

    // Get forecast
    const forecast = await this.carbonService.getForecast(dto.regionCode.toUpperCase());
    const isMock = forecast.isMockData;

    // Calculate required energy
    const requiredEnergy = vehicle.batteryCapacityKwh * (dto.targetSoc - dto.currentSoc) / 100;
    const maxChargeRateKw = vehicle.maxChargeRateKw;

    // Eligible 30-min slots: start >= ceil30(now) and end <= deadline (mirrors ML optimizer)
    const SLOT_MS = 30 * 60 * 1000;
    const firstStart = Math.ceil(now.getTime() / SLOT_MS) * SLOT_MS;
    const eligible = (forecast.forecastPoints ?? [])
      .map((fp: any) => ({
        start: new Date(fp.timestamp),
        end: new Date(new Date(fp.timestamp).getTime() + SLOT_MS),
        intensityGco2Kwh: Number(fp.intensityGco2Kwh),
      }))
      .filter((s: any) => s.start.getTime() >= firstStart && s.end.getTime() <= deadline.getTime())
      .sort((a: any, b: any) => a.start.getTime() - b.start.getTime());

    const perSlotKwh = maxChargeRateKw * 0.5;
    const needed = perSlotKwh > 0 ? Math.ceil(requiredEnergy / perSlotKwh - 1e-9) : Infinity;
    if (needed > eligible.length) {
      return { feasible: false, reason: 'Not enough time to reach target SoC before the deadline. Try extending the deadline or lowering the target SoC.' };
    }

    // Allocate full per-slot kWh, remainder in the last chronological slot
    const allocate = (chosen: any[]) => {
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

    // Baseline = charge immediately in the first N eligible slots
    const baselineSlots = allocate(eligible.slice(0, needed));
    // Optimised = N lowest-intensity slots (ties -> earlier start)
    const greenest = [...eligible]
      .sort((a: any, b: any) => a.intensityGco2Kwh - b.intensityGco2Kwh || a.start.getTime() - b.start.getTime())
      .slice(0, needed);
    const selectedSlots = allocate(greenest);

    const immediateCarbon = baselineSlots.reduce((sum, s) => sum + s.estimatedCarbonGrams, 0);
    const optimizedCarbon = selectedSlots.reduce((sum, s) => sum + s.estimatedCarbonGrams, 0);
    const carbonSaved = Math.max(0, Math.round((immediateCarbon - optimizedCarbon) * 100) / 100);

    // Save schedule
    const schedule = await this.prisma.chargingSchedule.create({
      data: {
        userId,
        vehicleId: dto.vehicleId,
        regionCode: dto.regionCode.toUpperCase(),
        currentSoc: dto.currentSoc,
        targetSoc: dto.targetSoc,
        deadline,
        intervals: selectedSlots as unknown as Prisma.InputJsonValue,
        carbonSavedGrams: carbonSaved,
        immediateChargingCarbonGrams: Math.round(immediateCarbon * 100) / 100,
        isMockForecast: isMock,
      },
      include: { vehicle: true },
    });

    return this.formatSchedule(schedule);
  }

  async list(userId: string, status?: string, page = 1, limit = 20) {
    const where: any = { userId };
    if (status) where.status = status;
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

  async getById(userId: string, id: string) {
    const s = await this.prisma.chargingSchedule.findUnique({
      where: { id }, include: { vehicle: true },
    });
    if (!s) throw new NotFoundException('Schedule not found');
    if (s.userId !== userId) throw new ForbiddenException('Not your schedule');
    return this.formatSchedule(s);
  }

  async cancel(userId: string, id: string) {
    const s = await this.prisma.chargingSchedule.findUnique({ where: { id } });
    if (!s) throw new NotFoundException('Schedule not found');
    if (s.userId !== userId) throw new ForbiddenException('Not your schedule');
    if (s.status === 'completed' || s.status === 'cancelled') {
      throw new BadRequestException('Schedule already ' + s.status);
    }
    const updated = await this.prisma.chargingSchedule.update({
      where: { id }, data: { status: 'cancelled' },
    });
    return { id: updated.id, status: updated.status, updatedAt: updated.updatedAt.toISOString() };
  }

  async complete(userId: string, id: string) {
    const s = await this.prisma.chargingSchedule.findUnique({ where: { id }, include: { vehicle: true } });
    if (!s) throw new NotFoundException('Schedule not found');
    if (s.userId !== userId) throw new ForbiddenException('Not your schedule');
    if (s.status === 'completed') throw new BadRequestException('Schedule already completed');
    if (s.status === 'cancelled') throw new BadRequestException('Schedule is cancelled');

    const intervals = (s.intervals as any[]) ?? [];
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
}
