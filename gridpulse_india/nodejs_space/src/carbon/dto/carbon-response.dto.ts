import { ApiProperty } from '@nestjs/swagger';

export class GenerationMixDto {
  @ApiProperty() solar: number;
  @ApiProperty() wind: number;
  @ApiProperty() hydro: number;
  @ApiProperty() nuclear: number;
  @ApiProperty() coal: number;
  @ApiProperty() gas: number;
  @ApiProperty() biomass: number;
  @ApiProperty() imports: number;
}

export class RegionIntensityDto {
  @ApiProperty() regionCode: string;
  @ApiProperty() name: string;
  @ApiProperty() intensityGco2Kwh: number;
  @ApiProperty() updatedAt: string;
}

export class AllRegionsCurrentDto {
  @ApiProperty({ type: () => [RegionIntensityDto] }) regions: RegionIntensityDto[];
}

export class RegionCurrentDetailDto {
  @ApiProperty() regionCode: string;
  @ApiProperty() name: string;
  @ApiProperty() intensityGco2Kwh: number;
  @ApiProperty({ type: () => GenerationMixDto }) generationMix: GenerationMixDto;
  @ApiProperty() updatedAt: string;
}

export class HistoryDataPointDto {
  @ApiProperty() timestamp: string;
  @ApiProperty() intensityGco2Kwh: number;
}

export class HistoryResponseDto {
  @ApiProperty() regionCode: string;
  @ApiProperty({ type: () => [HistoryDataPointDto] }) dataPoints: HistoryDataPointDto[];
}

export class ForecastPointDto {
  @ApiProperty() timestamp: string;
  @ApiProperty() intensityGco2Kwh: number;
}

export class ForecastResponseDto {
  @ApiProperty() regionCode: string;
  @ApiProperty({ type: () => [ForecastPointDto] }) forecastPoints: ForecastPointDto[];
  @ApiProperty() generatedAt: string;
  @ApiProperty() isMockData: boolean;
}

export class GenerationMixResponseDto {
  @ApiProperty() regionCode: string;
  @ApiProperty({ type: () => GenerationMixDto }) mix: GenerationMixDto;
  @ApiProperty() updatedAt: string;
}
