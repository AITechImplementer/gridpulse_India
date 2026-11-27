// @ts-nocheck
import type { AuditLogItemDtoDetails } from './auditLogItemDtoDetails';

export interface AuditLogItemDto {
  id: string;
  /** @nullable */
  adminUserName: string | null;
  action: string;
  targetType: string;
  targetId: string;
  details: AuditLogItemDtoDetails;
  createdAt: string;
}
