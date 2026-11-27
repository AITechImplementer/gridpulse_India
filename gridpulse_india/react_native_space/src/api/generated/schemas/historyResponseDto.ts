// @ts-nocheck
import type { HistoryDataPointDto } from './historyDataPointDto';

export interface HistoryResponseDto {
  regionCode: string;
  dataPoints: HistoryDataPointDto[];
}
