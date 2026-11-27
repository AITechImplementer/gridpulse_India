// @ts-nocheck

export interface UserResponseDto {
  id: string;
  email: string;
  name: string;
  role: string;
  /** @nullable */
  regionCode: string | null;
  /** @nullable */
  isActive?: boolean | null;
  createdAt: string;
}
