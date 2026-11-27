export declare class HeatmapRegionDto {
    regionCode: string;
    name: string;
    lat: number;
    lon: number;
    intensityGco2Kwh: number;
    geojsonBoundary: object;
    updatedAt?: string;
}
export declare class HeatmapResponseDto {
    regions: HeatmapRegionDto[];
}
export declare class HeatmapHistoryResponseDto {
    regions: HeatmapRegionDto[];
    timestamp: string;
}
