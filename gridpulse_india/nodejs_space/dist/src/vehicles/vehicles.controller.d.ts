import { VehiclesService } from './vehicles.service';
import { CreateVehicleDto, UpdateVehicleDto, VehicleResponseDto, VehicleListResponseDto, VehicleDeleteResponseDto } from './dto/vehicle.dto';
export declare class VehiclesController {
    private vehiclesService;
    constructor(vehiclesService: VehiclesService);
    list(req: any): Promise<VehicleListResponseDto>;
    create(req: any, dto: CreateVehicleDto): Promise<VehicleResponseDto>;
    update(req: any, id: string, dto: UpdateVehicleDto): Promise<VehicleResponseDto>;
    remove(req: any, id: string): Promise<VehicleDeleteResponseDto>;
}
