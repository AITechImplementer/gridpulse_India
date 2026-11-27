import { ApiProperty } from '@nestjs/swagger';
import { IsString, IsNumber, Min, Max, IsDateString, IsUUID } from 'class-validator';

export class CreateScheduleDto {
  @IsUUID() vehicleId: string;
  @IsString() regionCode: string;
  @IsNumber() @Min(0) @Max(99) currentSoc: number;
  @IsNumber() @Min(1) @Max(100) targetSoc: number;
  @IsDateString() deadline: string;
}

export class ScheduleIntervalDto {
  @ApiProperty() start: string;
  @ApiProperty() end: string;
  @ApiProperty() estimatedKwh: number;
  @ApiProperty() estimatedCarbonGrams: number;
  @ApiProperty() intensityGco2Kwh: number;
}

export class ScheduleResponseDto {
  @ApiProperty() id: string;
  @ApiProperty({ nullable: true }) vehicleId: string | null;
  @ApiProperty({ nullable: true }) vehicleName: string | null;
  @ApiProperty() regionCode: string;
  @ApiProperty() currentSoc: number;
  @ApiProperty() targetSoc: number;
  @ApiProperty() deadline: string;
  @ApiProperty({ type: () => [ScheduleIntervalDto] }) intervals: ScheduleIntervalDto[];
  @ApiProperty() carbonSavedGrams: number;
  @ApiProperty() immediateChargingCarbonGrams: number;
  @ApiProperty() status: string;
  @ApiProperty() isMockForecast: boolean;
  @ApiProperty() createdAt: string;
  @ApiProperty({ nullable: true }) updatedAt?: string;
}

export class InfeasibleResponseDto {
  @ApiProperty() feasible: boolean;
  @ApiProperty() reason: string;
}

export class ScheduleListResponseDto {
  @ApiProperty({ type: () => [ScheduleResponseDto] }) items: ScheduleResponseDto[];
  @ApiProperty() total: number;
  @ApiProperty() page: number;
  @ApiProperty() totalPages: number;
}

export class CancelResponseDto {
  @ApiProperty() id: string;
  @ApiProperty() status: string;
  @ApiProperty() updatedAt: string;
}

export class CompleteResponseDto {
  @ApiProperty() id: string;
  @ApiProperty() status: string;
  @ApiProperty({ nullable: true }) sessionId?: string;
  @ApiProperty() updatedAt: string;
}
