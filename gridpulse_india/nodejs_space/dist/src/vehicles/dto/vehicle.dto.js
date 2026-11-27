"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.VehicleDeleteResponseDto = exports.VehicleListResponseDto = exports.VehicleResponseDto = exports.UpdateVehicleDto = exports.CreateVehicleDto = void 0;
const openapi = require("@nestjs/swagger");
const swagger_1 = require("@nestjs/swagger");
const class_validator_1 = require("class-validator");
class CreateVehicleDto {
    make;
    model;
    batteryCapacityKwh;
    maxChargeRateKw;
    static _OPENAPI_METADATA_FACTORY() {
        return { make: { required: true, type: () => String }, model: { required: true, type: () => String }, batteryCapacityKwh: { required: true, type: () => Number, minimum: 1, maximum: 200 }, maxChargeRateKw: { required: true, type: () => Number, minimum: 1, maximum: 350 } };
    }
}
exports.CreateVehicleDto = CreateVehicleDto;
__decorate([
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], CreateVehicleDto.prototype, "make", void 0);
__decorate([
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], CreateVehicleDto.prototype, "model", void 0);
__decorate([
    (0, class_validator_1.IsNumber)(),
    (0, class_validator_1.Min)(1),
    (0, class_validator_1.Max)(200),
    __metadata("design:type", Number)
], CreateVehicleDto.prototype, "batteryCapacityKwh", void 0);
__decorate([
    (0, class_validator_1.IsNumber)(),
    (0, class_validator_1.Min)(1),
    (0, class_validator_1.Max)(350),
    __metadata("design:type", Number)
], CreateVehicleDto.prototype, "maxChargeRateKw", void 0);
class UpdateVehicleDto {
    make;
    model;
    batteryCapacityKwh;
    maxChargeRateKw;
    static _OPENAPI_METADATA_FACTORY() {
        return { make: { required: false, type: () => String }, model: { required: false, type: () => String }, batteryCapacityKwh: { required: false, type: () => Number, minimum: 1, maximum: 200 }, maxChargeRateKw: { required: false, type: () => Number, minimum: 1, maximum: 350 } };
    }
}
exports.UpdateVehicleDto = UpdateVehicleDto;
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], UpdateVehicleDto.prototype, "make", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], UpdateVehicleDto.prototype, "model", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsNumber)(),
    (0, class_validator_1.Min)(1),
    (0, class_validator_1.Max)(200),
    __metadata("design:type", Number)
], UpdateVehicleDto.prototype, "batteryCapacityKwh", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsNumber)(),
    (0, class_validator_1.Min)(1),
    (0, class_validator_1.Max)(350),
    __metadata("design:type", Number)
], UpdateVehicleDto.prototype, "maxChargeRateKw", void 0);
class VehicleResponseDto {
    id;
    make;
    model;
    batteryCapacityKwh;
    maxChargeRateKw;
    createdAt;
    updatedAt;
    static _OPENAPI_METADATA_FACTORY() {
        return { id: { required: true, type: () => String }, make: { required: true, type: () => String }, model: { required: true, type: () => String }, batteryCapacityKwh: { required: true, type: () => Number }, maxChargeRateKw: { required: true, type: () => Number }, createdAt: { required: true, type: () => String }, updatedAt: { required: false, type: () => String } };
    }
}
exports.VehicleResponseDto = VehicleResponseDto;
__decorate([
    (0, swagger_1.ApiProperty)(),
    __metadata("design:type", String)
], VehicleResponseDto.prototype, "id", void 0);
__decorate([
    (0, swagger_1.ApiProperty)(),
    __metadata("design:type", String)
], VehicleResponseDto.prototype, "make", void 0);
__decorate([
    (0, swagger_1.ApiProperty)(),
    __metadata("design:type", String)
], VehicleResponseDto.prototype, "model", void 0);
__decorate([
    (0, swagger_1.ApiProperty)(),
    __metadata("design:type", Number)
], VehicleResponseDto.prototype, "batteryCapacityKwh", void 0);
__decorate([
    (0, swagger_1.ApiProperty)(),
    __metadata("design:type", Number)
], VehicleResponseDto.prototype, "maxChargeRateKw", void 0);
__decorate([
    (0, swagger_1.ApiProperty)(),
    __metadata("design:type", String)
], VehicleResponseDto.prototype, "createdAt", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ nullable: true }),
    __metadata("design:type", String)
], VehicleResponseDto.prototype, "updatedAt", void 0);
class VehicleListResponseDto {
    vehicles;
    static _OPENAPI_METADATA_FACTORY() {
        return { vehicles: { required: true, type: () => [require("./vehicle.dto").VehicleResponseDto] } };
    }
}
exports.VehicleListResponseDto = VehicleListResponseDto;
__decorate([
    (0, swagger_1.ApiProperty)({ type: () => [VehicleResponseDto] }),
    __metadata("design:type", Array)
], VehicleListResponseDto.prototype, "vehicles", void 0);
class VehicleDeleteResponseDto {
    success;
    static _OPENAPI_METADATA_FACTORY() {
        return { success: { required: true, type: () => Boolean } };
    }
}
exports.VehicleDeleteResponseDto = VehicleDeleteResponseDto;
__decorate([
    (0, swagger_1.ApiProperty)(),
    __metadata("design:type", Boolean)
], VehicleDeleteResponseDto.prototype, "success", void 0);
//# sourceMappingURL=vehicle.dto.js.map