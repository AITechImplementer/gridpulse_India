import { ApiProperty } from '@nestjs/swagger';

export class CronRunResponseDto {
  @ApiProperty() success: boolean;
  @ApiProperty() message: string;
  @ApiProperty() regionsUpdated: number;
  @ApiProperty() timestamp: string;
}

export class NotificationCronResponseDto {
  @ApiProperty() success: boolean;
  @ApiProperty() notificationsSent: number;
  @ApiProperty() timestamp: string;
}
