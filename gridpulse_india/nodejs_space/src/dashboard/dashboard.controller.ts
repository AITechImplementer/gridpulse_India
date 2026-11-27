import { Controller, Get, Query, UseGuards, Request as Req, ParseIntPipe } from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import { DashboardService } from './dashboard.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { SessionListResponseDto, SavingsSummaryDto, TimelineResponseDto } from './dto/dashboard-response.dto';

@ApiTags('Dashboard')
@UseGuards(JwtAuthGuard)
@Controller('api/dashboard')
export class DashboardController {
  constructor(private dashboardService: DashboardService) {}

  @Get('sessions')
  async getSessions(
    @Req() req: any,
    @Query('page', new ParseIntPipe({ optional: true })) page?: number,
    @Query('limit', new ParseIntPipe({ optional: true })) limit?: number,
  ): Promise<SessionListResponseDto> {
    return this.dashboardService.getSessions(req.user.id, page ?? 1, limit ?? 20);
  }

  @Get('savings')
  async getSavings(@Req() req: any): Promise<SavingsSummaryDto> {
    return this.dashboardService.getSavings(req.user.id);
  }

  @Get('savings/timeline')
  async getTimeline(
    @Req() req: any,
    @Query('from') from?: string,
    @Query('to') to?: string,
  ): Promise<TimelineResponseDto> {
    return this.dashboardService.getTimeline(req.user.id, from, to);
  }
}
