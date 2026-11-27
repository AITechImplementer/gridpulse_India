import { HeatmapService } from './heatmap.service';
import { HeatmapResponseDto, HeatmapHistoryResponseDto } from './dto/heatmap-response.dto';
export declare class HeatmapController {
    private heatmapService;
    constructor(heatmapService: HeatmapService);
    getHeatmap(): Promise<HeatmapResponseDto>;
    getHeatmapHistory(timestamp?: string): Promise<HeatmapHistoryResponseDto>;
}
