import { Controller, Get, Query } from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import { HeatmapService } from './heatmap.service';
import { Public } from '../auth/jwt-auth.guard';
import { HeatmapResponseDto, HeatmapHistoryResponseDto } from './dto/heatmap-response.dto';

@ApiTags('Heatmap')
@Controller('api/heatmap')
export class HeatmapController {
  constructor(private heatmapService: HeatmapService) {}

  @Public()
  @Get()
  async getHeatmap(): Promise<HeatmapResponseDto> {
    return this.heatmapService.getHeatmap();
  }

  @Public()
  @Get('history')
  async getHeatmapHistory(@Query('timestamp') timestamp?: string): Promise<HeatmapHistoryResponseDto> {
    return this.heatmapService.getHeatmapHistory(timestamp ?? new Date().toISOString());
  }
}
