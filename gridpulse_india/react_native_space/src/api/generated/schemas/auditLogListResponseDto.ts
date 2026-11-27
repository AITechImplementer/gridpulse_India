// @ts-nocheck
import type { AuditLogItemDto } from './auditLogItemDto';

export interface AuditLogListResponseDto {
  items: AuditLogItemDto[];
  total: number;
  page: number;
  totalPages: number;
}
