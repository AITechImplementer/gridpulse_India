// @ts-nocheck
import type { AdminUserDto } from './adminUserDto';

export interface AdminUserListResponseDto {
  items: AdminUserDto[];
  total: number;
  page: number;
  totalPages: number;
}
