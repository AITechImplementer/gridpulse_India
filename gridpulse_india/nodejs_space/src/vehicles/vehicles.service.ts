import { Injectable, NotFoundException, ForbiddenException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateVehicleDto, UpdateVehicleDto } from './dto/vehicle.dto';

@Injectable()
export class VehiclesService {
  constructor(private prisma: PrismaService) {}

  private format(v: any) {
    return {
      id: v.id, make: v.make, model: v.model,
      batteryCapacityKwh: v.batteryCapacityKwh,
      maxChargeRateKw: v.maxChargeRateKw,
      createdAt: v.createdAt?.toISOString?.() ?? String(v.createdAt),
      updatedAt: v.updatedAt?.toISOString?.() ?? String(v.updatedAt),
    };
  }

  async list(userId: string) {
    const vehicles = await this.prisma.vehicle.findMany({ where: { userId }, orderBy: { createdAt: 'desc' } });
    return { vehicles: vehicles.map(v => this.format(v)) };
  }

  async create(userId: string, dto: CreateVehicleDto) {
    const vehicle = await this.prisma.vehicle.create({
      data: { userId, make: dto.make, model: dto.model, batteryCapacityKwh: dto.batteryCapacityKwh, maxChargeRateKw: dto.maxChargeRateKw },
    });
    return this.format(vehicle);
  }

  async update(userId: string, id: string, dto: UpdateVehicleDto) {
    const vehicle = await this.prisma.vehicle.findUnique({ where: { id } });
    if (!vehicle) throw new NotFoundException('Vehicle not found');
    if (vehicle.userId !== userId) throw new ForbiddenException('Not your vehicle');
    const updated = await this.prisma.vehicle.update({ where: { id }, data: { ...dto } });
    return this.format(updated);
  }

  async remove(userId: string, id: string) {
    const vehicle = await this.prisma.vehicle.findUnique({ where: { id } });
    if (!vehicle) throw new NotFoundException('Vehicle not found');
    if (vehicle.userId !== userId) throw new ForbiddenException('Not your vehicle');
    await this.prisma.vehicle.delete({ where: { id } });
    return { success: true };
  }
}
