import { ApiProperty } from '@nestjs/swagger';

export class HeatmapRegionDto {
  @ApiProperty() regionCode: string;
  @ApiProperty() name: string;
  @ApiProperty() lat: number;
  @ApiProperty() lon: number;
  @ApiProperty() intensityGco2Kwh: number;
  @ApiProperty() geojsonBoundary: object;
  @ApiProperty({ nullable: true }) updatedAt?: string;
}

export class HeatmapResponseDto {
  @ApiProperty({ type: () => [HeatmapRegionDto] }) regions: HeatmapRegionDto[];
}

export class HeatmapHistoryResponseDto {
  @ApiProperty({ type: () => [HeatmapRegionDto] }) regions: HeatmapRegionDto[];
  @ApiProperty() timestamp: string;
}
