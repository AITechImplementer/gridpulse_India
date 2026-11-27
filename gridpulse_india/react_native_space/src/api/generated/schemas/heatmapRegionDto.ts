// @ts-nocheck
import type { HeatmapRegionDtoGeojsonBoundary } from './heatmapRegionDtoGeojsonBoundary';

export interface HeatmapRegionDto {
  regionCode: string;
  name: string;
  lat: number;
  lon: number;
  intensityGco2Kwh: number;
  geojsonBoundary: HeatmapRegionDtoGeojsonBoundary;
  /** @nullable */
  updatedAt?: string | null;
}
