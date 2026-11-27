import { ApiProperty } from '@nestjs/swagger';

export class SessionItemDto {
  @ApiProperty() id: string;
  @ApiProperty() scheduleId: string;
  @ApiProperty({ nullable: true }) regionCode: string | null;
  @ApiProperty({ nullable: true }) vehicleName: string | null;
  @ApiProperty() startTime: string;
  @ApiProperty() endTime: string;
  @ApiProperty() energyDeliveredKwh: number;
  @ApiProperty() carbonSavedGrams: number;
  @ApiProperty() createdAt: string;
}

export class SessionListResponseDto {
  @ApiProperty({ type: () => [SessionItemDto] }) items: SessionItemDto[];
  @ApiProperty() total: number;
  @ApiProperty() page: number;
  @ApiProperty() totalPages: number;
}

export class SavingsSummaryDto {
  @ApiProperty() totalCarbonSavedGrams: number;
  @ApiProperty() totalSessions: number;
  @ApiProperty() totalEnergyKwh: number;
  @ApiProperty() averageSavingsPerSession: number;
}

export class TimelinePointDto {
  @ApiProperty() date: string;
  @ApiProperty() cumulativeCarbonSavedGrams: number;
}

export class TimelineResponseDto {
  @ApiProperty({ type: () => [TimelinePointDto] }) dataPoints: TimelinePointDto[];
}
