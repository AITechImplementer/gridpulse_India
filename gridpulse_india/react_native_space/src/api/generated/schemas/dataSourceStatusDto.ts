// @ts-nocheck

export interface DataSourceStatusDto {
  name: string;
  status: string;
  /** @nullable */
  lastFetchAt: string | null;
}
