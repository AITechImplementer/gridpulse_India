// @ts-nocheck
import type { SessionItemDto } from './sessionItemDto';

export interface SessionListResponseDto {
  items: SessionItemDto[];
  total: number;
  page: number;
  totalPages: number;
}
