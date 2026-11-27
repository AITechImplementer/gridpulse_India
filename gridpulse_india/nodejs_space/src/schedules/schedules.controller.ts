import { Controller, Get, Post, Patch, Body, Param, Query, UseGuards, Request as Req, ParseIntPipe } from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import { SchedulesService } from './schedules.service';
import { CreateScheduleDto, ScheduleResponseDto, ScheduleListResponseDto, CancelResponseDto, CompleteResponseDto } from './dto/schedule.dto';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';

@ApiTags('Schedules')
@UseGuards(JwtAuthGuard)
@Controller('api/schedules')
export class SchedulesController {
  constructor(private schedulesService: SchedulesService) {}

  @Post()
  async create(@Req() req: any, @Body() dto: CreateScheduleDto): Promise<ScheduleResponseDto> {
    return this.schedulesService.create(req.user.id, dto) as any;
  }

  @Get()
  async list(
    @Req() req: any,
    @Query('status') status?: string,
    @Query('page', new ParseIntPipe({ optional: true })) page?: number,
    @Query('limit', new ParseIntPipe({ optional: true })) limit?: number,
  ): Promise<ScheduleListResponseDto> {
    return this.schedulesService.list(req.user.id, status, page ?? 1, limit ?? 20);
  }

  @Get(':id')
  async getById(@Req() req: any, @Param('id') id: string): Promise<ScheduleResponseDto> {
    return this.schedulesService.getById(req.user.id, id);
  }

  @Patch(':id/cancel')
  async cancel(@Req() req: any, @Param('id') id: string): Promise<CancelResponseDto> {
    return this.schedulesService.cancel(req.user.id, id);
  }

  @Patch(':id/complete')
  async complete(@Req() req: any, @Param('id') id: string): Promise<CompleteResponseDto> {
    return this.schedulesService.complete(req.user.id, id);
  }
}
