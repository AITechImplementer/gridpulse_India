import { Controller, Get, Param, Query } from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import { CarbonService } from './carbon.service';
import { Public } from '../auth/jwt-auth.guard';
import {
  AllRegionsCurrentDto, RegionCurrentDetailDto,
  HistoryResponseDto, ForecastResponseDto, GenerationMixResponseDto,
} from './dto/carbon-response.dto';

@ApiTags('Carbon')
@Controller('api/carbon')
export class CarbonController {
  constructor(private carbonService: CarbonService) {}

  @Public()
  @Get('current')
  async getAllCurrent(): Promise<AllRegionsCurrentDto> {
    return this.carbonService.getAllCurrentIntensities();
  }

  @Public()
  @Get('current/:regionCode')
  async getRegionCurrent(@Param('regionCode') regionCode: string): Promise<RegionCurrentDetailDto> {
    return this.carbonService.getCurrentForRegion(regionCode.toUpperCase());
  }

  @Public()
  @Get('history/:regionCode')
  async getHistory(
    @Param('regionCode') regionCode: string,
    @Query('from') from?: string,
    @Query('to') to?: string,
  ): Promise<HistoryResponseDto> {
    return this.carbonService.getHistory(regionCode.toUpperCase(), from, to);
  }

  @Public()
  @Get('forecast/:regionCode')
  async getForecast(@Param('regionCode') regionCode: string): Promise<ForecastResponseDto> {
    return this.carbonService.getForecast(regionCode.toUpperCase());
  }

  @Public()
  @Get('generation-mix/:regionCode')
  async getGenerationMix(@Param('regionCode') regionCode: string): Promise<GenerationMixResponseDto> {
    return this.carbonService.getGenerationMix(regionCode.toUpperCase());
  }
}
