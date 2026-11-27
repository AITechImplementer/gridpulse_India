// @ts-nocheck
import type { GenerationMixDto } from './generationMixDto';

export interface RegionCurrentDetailDto {
  regionCode: string;
  name: string;
  intensityGco2Kwh: number;
  generationMix: GenerationMixDto;
  updatedAt: string;
}
