import { CarbonService } from './carbon.service';
import { AllRegionsCurrentDto, RegionCurrentDetailDto, HistoryResponseDto, ForecastResponseDto, GenerationMixResponseDto } from './dto/carbon-response.dto';
export declare class CarbonController {
    private carbonService;
    constructor(carbonService: CarbonService);
    getAllCurrent(): Promise<AllRegionsCurrentDto>;
    getRegionCurrent(regionCode: string): Promise<RegionCurrentDetailDto>;
    getHistory(regionCode: string, from?: string, to?: string): Promise<HistoryResponseDto>;
    getForecast(regionCode: string): Promise<ForecastResponseDto>;
    getGenerationMix(regionCode: string): Promise<GenerationMixResponseDto>;
}
