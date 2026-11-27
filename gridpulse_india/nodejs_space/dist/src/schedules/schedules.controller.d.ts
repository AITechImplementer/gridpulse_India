import { SchedulesService } from './schedules.service';
import { CreateScheduleDto, ScheduleResponseDto, ScheduleListResponseDto, CancelResponseDto, CompleteResponseDto } from './dto/schedule.dto';
export declare class SchedulesController {
    private schedulesService;
    constructor(schedulesService: SchedulesService);
    create(req: any, dto: CreateScheduleDto): Promise<ScheduleResponseDto>;
    list(req: any, status?: string, page?: number, limit?: number): Promise<ScheduleListResponseDto>;
    getById(req: any, id: string): Promise<ScheduleResponseDto>;
    cancel(req: any, id: string): Promise<CancelResponseDto>;
    complete(req: any, id: string): Promise<CompleteResponseDto>;
}
