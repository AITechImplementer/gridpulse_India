export declare class AdminUserDto {
    id: string;
    email: string;
    name: string;
    role: string;
    isActive: boolean;
    vehicleCount: number;
    scheduleCount: number;
    createdAt: string;
}
export declare class AdminUserListResponseDto {
    items: AdminUserDto[];
    total: number;
    page: number;
    totalPages: number;
}
export declare class ToggleActiveResponseDto {
    id: string;
    isActive: boolean;
    updatedAt: string;
}
export declare class DataSourceStatusDto {
    name: string;
    status: string;
    lastFetchAt: string | null;
}
export declare class HealthResponseDto {
    apiUptime: string;
    dataSources: DataSourceStatusDto[];
    lastCronRunAt: string | null;
}
export declare class RetrainResponseDto {
    success: boolean;
    message: string;
    triggeredAt: string;
}
export declare class AuditLogItemDto {
    id: string;
    adminUserName: string | null;
    action: string;
    targetType: string;
    targetId: string;
    details: object;
    createdAt: string;
}
export declare class AuditLogListResponseDto {
    items: AuditLogItemDto[];
    total: number;
    page: number;
    totalPages: number;
}
