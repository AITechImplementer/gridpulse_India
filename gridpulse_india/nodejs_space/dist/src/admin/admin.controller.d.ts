import { AdminService } from './admin.service';
import { AdminUserListResponseDto, ToggleActiveResponseDto, HealthResponseDto, RetrainResponseDto, AuditLogListResponseDto } from './dto/admin-response.dto';
export declare class AdminController {
    private adminService;
    constructor(adminService: AdminService);
    getUsers(page?: number, limit?: number, search?: string): Promise<AdminUserListResponseDto>;
    deactivateUser(req: any, id: string): Promise<ToggleActiveResponseDto>;
    activateUser(req: any, id: string): Promise<ToggleActiveResponseDto>;
    getHealth(): Promise<HealthResponseDto>;
    triggerRetrain(req: any): Promise<RetrainResponseDto>;
    getAuditLogs(page?: number, limit?: number, action?: string): Promise<AuditLogListResponseDto>;
}
