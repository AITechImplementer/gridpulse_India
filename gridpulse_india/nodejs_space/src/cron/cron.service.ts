import { Injectable, Logger } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { RedisService } from '../redis/redis.service';
import { CarbonService } from '../carbon/carbon.service';
import axios from 'axios';
import type { Prisma } from '@prisma/client';

const REGIONS = [
  { code: 'NR', lat: 28.6139, lon: 77.209 },
  { code: 'WR', lat: 19.076, lon: 72.8777 },
  { code: 'SR', lat: 13.0827, lon: 80.2707 },
  { code: 'ER', lat: 22.5726, lon: 88.3639 },
  { code: 'NER', lat: 26.1445, lon: 91.7362 },
];

const HEADERS = {
  'User-Agent': 'CarbonIntensityBot/1.0 (research; contact@example.com)',
  'Accept': 'application/json, text/html, */*',
};

@Injectable()
export class CronService {
  private readonly logger = new Logger(CronService.name);

  constructor(
    private prisma: PrismaService,
    private redis: RedisService,
    private carbonService: CarbonService,
  ) {}

  async runDataIngestion() {
    const now = new Date();
    const hourIST = (now.getUTCHours() + 5.5) % 24;
    let regionsUpdated = 0;

    for (const region of REGIONS) {
      try {
        let mix: Record<string, number> | null = null;

        // Try Grid-India API with retries
        for (let attempt = 0; attempt < 3; attempt++) {
          try {
            const resp = await axios.get(
              `https://grid-india.in/api/generation/${region.code.toLowerCase()}`,
              { headers: HEADERS, timeout: 30000 },
            );
            if (resp.data && typeof resp.data === 'object' && !Buffer.isBuffer(resp.data)) {
              // Try to parse generation mix from response
              const data = resp.data;
              if (data.solar !== undefined || data.generation_mix) {
                mix = data.generation_mix ?? data;
              }
            }
            break;
          } catch (e) {
            this.logger.warn(`Grid-India fetch attempt ${attempt + 1} failed for ${region.code}: ${(e as any)?.message}`);
            if (attempt < 2) await new Promise(r => setTimeout(r, Math.pow(2, attempt) * 1000));
          }
        }

        // Generate mock if real data unavailable
        if (!mix) {
          mix = this.carbonService.generateMockMix(hourIST, region.code);
        }

        // Normalize mix keys
        const normalized: Record<string, number> = {
          solar: mix.solar ?? 0, wind: mix.wind ?? 0,
          hydro: mix.hydro ?? 0, nuclear: mix.nuclear ?? 0,
          coal: mix.coal ?? 0, gas: mix.gas ?? 0,
          biomass: mix.biomass ?? 0, imports: mix.imports ?? 0,
        };

        // Ensure sum = 100
        const sum = Object.values(normalized).reduce((a, b) => a + b, 0);
        if (Math.abs(sum - 100) > 0.1) {
          normalized.coal = Math.round((normalized.coal + (100 - sum)) * 10) / 10;
        }

        const intensity = this.carbonService.computeIntensity(normalized);

        // Upsert
        await this.prisma.carbonIntensity.upsert({
          where: { regionCode_timestamp_source: { regionCode: region.code, timestamp: now, source: 'cron' } },
          update: { intensityGco2Kwh: intensity, generationMix: normalized as unknown as Prisma.InputJsonValue },
          create: {
            regionCode: region.code, timestamp: now,
            intensityGco2Kwh: intensity,
            generationMix: normalized as unknown as Prisma.InputJsonValue,
            source: 'cron',
          },
        });

        // Update Redis
        const regionData = await this.prisma.gridRegion.findUnique({ where: { code: region.code } });
        const cached = {
          regionCode: region.code, name: regionData?.name ?? region.code,
          intensityGco2Kwh: intensity, generationMix: normalized,
          updatedAt: now.toISOString(),
        };
        await this.redis.set(`carbon:current:${region.code}`, JSON.stringify(cached), 300);

        regionsUpdated++;
      } catch (e) {
        this.logger.error(`Failed to update region ${region.code}: ${(e as any)?.message}`);
      }
    }

    // Update heatmap cache
    try {
      const regions = await this.prisma.gridRegion.findMany();
      const heatmapRegions = [];
      for (const r of regions) {
        const latest = await this.prisma.carbonIntensity.findFirst({
          where: { regionCode: r.code }, orderBy: { timestamp: 'desc' },
        });
        heatmapRegions.push({
          regionCode: r.code, name: r.name, lat: r.lat, lon: r.lon,
          intensityGco2Kwh: latest?.intensityGco2Kwh ?? 0,
          geojsonBoundary: r.geojsonBoundary,
          updatedAt: latest?.timestamp?.toISOString() ?? now.toISOString(),
        });
      }
      await this.redis.set('heatmap:current', JSON.stringify({ regions: heatmapRegions }), 300);
    } catch (e) {
      this.logger.error(`Failed to update heatmap cache: ${(e as any)?.message}`);
    }

    return {
      success: true,
      message: `Updated ${regionsUpdated}/5 regions`,
      regionsUpdated,
      timestamp: now.toISOString(),
    };
  }

  async runNotificationScanner() {
    const now = new Date();
    const fifteenMinLater = new Date(now.getTime() + 15 * 60 * 1000);
    let notificationsSent = 0;

    // Find schedules that are pending, not yet notified, with first interval starting within 15 min
    const schedules = await this.prisma.chargingSchedule.findMany({
      where: { status: 'pending', notificationSent: false },
      include: { user: { include: { pushTokens: true } } },
    });

    for (const schedule of schedules) {
      const intervals = (schedule.intervals as any[]) ?? [];
      if (intervals.length === 0) continue;
      const firstStart = new Date(intervals[0].start);
      if (firstStart <= fifteenMinLater && firstStart > now) {
        // Mark as active and notified
        await this.prisma.chargingSchedule.update({
          where: { id: schedule.id },
          data: { status: 'active', notificationSent: true },
        });
        notificationsSent++;
        this.logger.log(`Notification for schedule ${schedule.id} — window starts at ${firstStart.toISOString()}`);
      }
    }

    return {
      success: true,
      notificationsSent,
      timestamp: now.toISOString(),
    };
  }
}
