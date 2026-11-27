// @ts-nocheck
import type { HeatmapRegionDto } from './heatmapRegionDto';

export interface HeatmapHistoryResponseDto {
  regions: HeatmapRegionDto[];
  timestamp: string;
}
