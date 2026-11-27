import { DashboardService } from './dashboard.service';
import { SessionListResponseDto, SavingsSummaryDto, TimelineResponseDto } from './dto/dashboard-response.dto';
export declare class DashboardController {
    private dashboardService;
    constructor(dashboardService: DashboardService);
    getSessions(req: any, page?: number, limit?: number): Promise<SessionListResponseDto>;
    getSavings(req: any): Promise<SavingsSummaryDto>;
    getTimeline(req: any, from?: string, to?: string): Promise<TimelineResponseDto>;
}
