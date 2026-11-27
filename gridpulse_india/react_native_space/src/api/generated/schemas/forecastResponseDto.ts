// @ts-nocheck
import type { ForecastPointDto } from './forecastPointDto';

export interface ForecastResponseDto {
  regionCode: string;
  forecastPoints: ForecastPointDto[];
  generatedAt: string;
  isMockData: boolean;
}
