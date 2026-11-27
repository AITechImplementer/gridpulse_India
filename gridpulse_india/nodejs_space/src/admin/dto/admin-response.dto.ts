import { ApiProperty } from '@nestjs/swagger';

export class AdminUserDto {
  @ApiProperty() id: string;
  @ApiProperty() email: string;
  @ApiProperty() name: string;
  @ApiProperty() role: string;
  @ApiProperty() isActive: boolean;
  @ApiProperty() vehicleCount: number;
  @ApiProperty() scheduleCount: number;
  @ApiProperty() createdAt: string;
}

export class AdminUserListResponseDto {
  @ApiProperty({ type: () => [AdminUserDto] }) items: AdminUserDto[];
  @ApiProperty() total: number;
  @ApiProperty() page: number;
  @ApiProperty() totalPages: number;
}

export class ToggleActiveResponseDto {
  @ApiProperty() id: string;
  @ApiProperty() isActive: boolean;
  @ApiProperty() updatedAt: string;
}

export class DataSourceStatusDto {
  @ApiProperty() name: string;
  @ApiProperty() status: string;
  @ApiProperty({ nullable: true }) lastFetchAt: string | null;
}

export class HealthResponseDto {
  @ApiProperty() apiUptime: string;
  @ApiProperty({ type: () => [DataSourceStatusDto] }) dataSources: DataSourceStatusDto[];
  @ApiProperty({ nullable: true }) lastCronRunAt: string | null;
}

export class RetrainResponseDto {
  @ApiProperty() success: boolean;
  @ApiProperty() message: string;
  @ApiProperty() triggeredAt: string;
}

export class AuditLogItemDto {
  @ApiProperty() id: string;
  @ApiProperty({ nullable: true }) adminUserName: string | null;
  @ApiProperty() action: string;
  @ApiProperty() targetType: string;
  @ApiProperty() targetId: string;
  @ApiProperty() details: object;
  @ApiProperty() createdAt: string;
}

export class AuditLogListResponseDto {
  @ApiProperty({ type: () => [AuditLogItemDto] }) items: AuditLogItemDto[];
  @ApiProperty() total: number;
  @ApiProperty() page: number;
  @ApiProperty() totalPages: number;
}
