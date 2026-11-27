import { Controller, Get, Post, Put, Delete, Body, Param, UseGuards, Request as Req } from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import { VehiclesService } from './vehicles.service';
import { CreateVehicleDto, UpdateVehicleDto, VehicleResponseDto, VehicleListResponseDto, VehicleDeleteResponseDto } from './dto/vehicle.dto';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';

@ApiTags('Vehicles')
@UseGuards(JwtAuthGuard)
@Controller('api/vehicles')
export class VehiclesController {
  constructor(private vehiclesService: VehiclesService) {}

  @Get()
  async list(@Req() req: any): Promise<VehicleListResponseDto> {
    return this.vehiclesService.list(req.user.id);
  }

  @Post()
  async create(@Req() req: any, @Body() dto: CreateVehicleDto): Promise<VehicleResponseDto> {
    return this.vehiclesService.create(req.user.id, dto);
  }

  @Put(':id')
  async update(@Req() req: any, @Param('id') id: string, @Body() dto: UpdateVehicleDto): Promise<VehicleResponseDto> {
    return this.vehiclesService.update(req.user.id, id, dto);
  }

  @Delete(':id')
  async remove(@Req() req: any, @Param('id') id: string): Promise<VehicleDeleteResponseDto> {
    return this.vehiclesService.remove(req.user.id, id);
  }
}
