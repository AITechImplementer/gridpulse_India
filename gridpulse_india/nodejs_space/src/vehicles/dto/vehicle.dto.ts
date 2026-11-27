import { ApiProperty } from '@nestjs/swagger';
import { IsString, IsNumber, Min, Max, IsOptional } from 'class-validator';

export class CreateVehicleDto {
  @IsString() make: string;
  @IsString() model: string;
  @IsNumber() @Min(1) @Max(200) batteryCapacityKwh: number;
  @IsNumber() @Min(1) @Max(350) maxChargeRateKw: number;
}

export class UpdateVehicleDto {
  @IsOptional() @IsString() make?: string;
  @IsOptional() @IsString() model?: string;
  @IsOptional() @IsNumber() @Min(1) @Max(200) batteryCapacityKwh?: number;
  @IsOptional() @IsNumber() @Min(1) @Max(350) maxChargeRateKw?: number;
}

export class VehicleResponseDto {
  @ApiProperty() id: string;
  @ApiProperty() make: string;
  @ApiProperty() model: string;
  @ApiProperty() batteryCapacityKwh: number;
  @ApiProperty() maxChargeRateKw: number;
  @ApiProperty() createdAt: string;
  @ApiProperty({ nullable: true }) updatedAt?: string;
}

export class VehicleListResponseDto {
  @ApiProperty({ type: () => [VehicleResponseDto] }) vehicles: VehicleResponseDto[];
}

export class VehicleDeleteResponseDto {
  @ApiProperty() success: boolean;
}
