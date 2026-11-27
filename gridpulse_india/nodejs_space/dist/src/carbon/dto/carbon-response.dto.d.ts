export declare class GenerationMixDto {
    solar: number;
    wind: number;
    hydro: number;
    nuclear: number;
    coal: number;
    gas: number;
    biomass: number;
    imports: number;
}
export declare class RegionIntensityDto {
    regionCode: string;
    name: string;
    intensityGco2Kwh: number;
    updatedAt: string;
}
export declare class AllRegionsCurrentDto {
    regions: RegionIntensityDto[];
}
export declare class RegionCurrentDetailDto {
    regionCode: string;
    name: string;
    intensityGco2Kwh: number;
    generationMix: GenerationMixDto;
    updatedAt: string;
}
export declare class HistoryDataPointDto {
    timestamp: string;
    intensityGco2Kwh: number;
}
export declare class HistoryResponseDto {
    regionCode: string;
    dataPoints: HistoryDataPointDto[];
}
export declare class ForecastPointDto {
    timestamp: string;
    intensityGco2Kwh: number;
}
export declare class ForecastResponseDto {
    regionCode: string;
    forecastPoints: ForecastPointDto[];
    generatedAt: string;
    isMockData: boolean;
}
export declare class GenerationMixResponseDto {
    regionCode: string;
    mix: GenerationMixDto;
    updatedAt: string;
}
