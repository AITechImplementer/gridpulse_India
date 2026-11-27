import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { RedisService } from '../redis/redis.service';

@Injectable()
export class HeatmapService {
  constructor(private prisma: PrismaService, private redis: RedisService) {}

  async getHeatmap() {
    const cached = await this.redis.get('heatmap:current');
    if (cached) {
      try { return JSON.parse(cached); } catch { /* fallthrough */ }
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

  async getHeatmapHistory(timestamp: string) {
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
        geojsonBoundary: region.geojsonBoundary as unknown as object,
      });
    }
    return { regions: result, timestamp: ts.toISOString() };
  }
}
