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
exports.CompleteResponseDto = exports.CancelResponseDto = exports.ScheduleListResponseDto = exports.InfeasibleResponseDto = exports.ScheduleResponseDto = exports.ScheduleIntervalDto = exports.CreateScheduleDto = void 0;
const openapi = require("@nestjs/swagger");
const swagger_1 = require("@nestjs/swagger");
const class_validator_1 = require("class-validator");
class CreateScheduleDto {
    vehicleId;
    regionCode;
    currentSoc;
    targetSoc;
    deadline;
    static _OPENAPI_METADATA_FACTORY() {
        return { vehicleId: { required: true, type: () => String, format: "uuid" }, regionCode: { required: true, type: () => String }, currentSoc: { required: true, type: () => Number, minimum: 0, maximum: 99 }, targetSoc: { required: true, type: () => Number, minimum: 1, maximum: 100 }, deadline: { required: true, type: () => String } };
    }
}
exports.CreateScheduleDto = CreateScheduleDto;
__decorate([
    (0, class_validator_1.IsUUID)(),
    __metadata("design:type", String)
], CreateScheduleDto.prototype, "vehicleId", void 0);
__decorate([
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], CreateScheduleDto.prototype, "regionCode", void 0);
__decorate([
    (0, class_validator_1.IsNumber)(),
    (0, class_validator_1.Min)(0),
    (0, class_validator_1.Max)(99),
    __metadata("design:type", Number)
], CreateScheduleDto.prototype, "currentSoc", void 0);
__decorate([
    (0, class_validator_1.IsNumber)(),
    (0, class_validator_1.Min)(1),
    (0, class_validator_1.Max)(100),
    __metadata("design:type", Number)
], CreateScheduleDto.prototype, "targetSoc", void 0);
__decorate([
    (0, class_validator_1.IsDateString)(),
    __metadata("design:type", String)
], CreateScheduleDto.prototype, "deadline", void 0);
class ScheduleIntervalDto {
    start;
    end;
    estimatedKwh;
    estimatedCarbonGrams;
    intensityGco2Kwh;
    static _OPENAPI_METADATA_FACTORY() {
        return { start: { required: true, type: () => String }, end: { required: true, type: () => String }, estimatedKwh: { required: true, type: () => Number }, estimatedCarbonGrams: { required: true, type: () => Number }, intensityGco2Kwh: { required: true, type: () => Number } };
    }
}
exports.ScheduleIntervalDto = ScheduleIntervalDto;
__decorate([
    (0, swagger_1.ApiProperty)(),
    __metadata("design:type", String)
], ScheduleIntervalDto.prototype, "start", void 0);
__decorate([
    (0, swagger_1.ApiProperty)(),
    __metadata("design:type", String)
], ScheduleIntervalDto.prototype, "end", void 0);
__decorate([
    (0, swagger_1.ApiProperty)(),
    __metadata("design:type", Number)
], ScheduleIntervalDto.prototype, "estimatedKwh", void 0);
__decorate([
    (0, swagger_1.ApiProperty)(),
    __metadata("design:type", Number)
], ScheduleIntervalDto.prototype, "estimatedCarbonGrams", void 0);
__decorate([
    (0, swagger_1.ApiProperty)(),
    __metadata("design:type", Number)
], ScheduleIntervalDto.prototype, "intensityGco2Kwh", void 0);
class ScheduleResponseDto {
    id;
    vehicleId;
    vehicleName;
    regionCode;
    currentSoc;
    targetSoc;
    deadline;
    intervals;
    carbonSavedGrams;
    immediateChargingCarbonGrams;
    status;
    isMockForecast;
    createdAt;
    updatedAt;
    static _OPENAPI_METADATA_FACTORY() {
        return { id: { required: true, type: () => String }, vehicleId: { required: true, type: () => String, nullable: true }, vehicleName: { required: true, type: () => String, nullable: true }, regionCode: { required: true, type: () => String }, currentSoc: { required: true, type: () => Number }, targetSoc: { required: true, type: () => Number }, deadline: { required: true, type: () => String }, intervals: { required: true, type: () => [require("./schedule.dto").ScheduleIntervalDto] }, carbonSavedGrams: { required: true, type: () => Number }, immediateChargingCarbonGrams: { required: true, type: () => Number }, status: { required: true, type: () => String }, isMockForecast: { required: true, type: () => Boolean }, createdAt: { required: true, type: () => String }, updatedAt: { required: false, type: () => String } };
    }
}
exports.ScheduleResponseDto = ScheduleResponseDto;
__decorate([
    (0, swagger_1.ApiProperty)(),
    __metadata("design:type", String)
], ScheduleResponseDto.prototype, "id", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ nullable: true }),
    __metadata("design:type", Object)
], ScheduleResponseDto.prototype, "vehicleId", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ nullable: true }),
    __metadata("design:type", Object)
], ScheduleResponseDto.prototype, "vehicleName", void 0);
__decorate([
    (0, swagger_1.ApiProperty)(),
    __metadata("design:type", String)
], ScheduleResponseDto.prototype, "regionCode", void 0);
__decorate([
    (0, swagger_1.ApiProperty)(),
    __metadata("design:type", Number)
], ScheduleResponseDto.prototype, "currentSoc", void 0);
__decorate([
    (0, swagger_1.ApiProperty)(),
    __metadata("design:type", Number)
], ScheduleResponseDto.prototype, "targetSoc", void 0);
__decorate([
    (0, swagger_1.ApiProperty)(),
    __metadata("design:type", String)
], ScheduleResponseDto.prototype, "deadline", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ type: () => [ScheduleIntervalDto] }),
    __metadata("design:type", Array)
], ScheduleResponseDto.prototype, "intervals", void 0);
__decorate([
    (0, swagger_1.ApiProperty)(),
    __metadata("design:type", Number)
], ScheduleResponseDto.prototype, "carbonSavedGrams", void 0);
__decorate([
    (0, swagger_1.ApiProperty)(),
    __metadata("design:type", Number)
], ScheduleResponseDto.prototype, "immediateChargingCarbonGrams", void 0);
__decorate([
    (0, swagger_1.ApiProperty)(),
    __metadata("design:type", String)
], ScheduleResponseDto.prototype, "status", void 0);
__decorate([
    (0, swagger_1.ApiProperty)(),
    __metadata("design:type", Boolean)
], ScheduleResponseDto.prototype, "isMockForecast", void 0);
__decorate([
    (0, swagger_1.ApiProperty)(),
    __metadata("design:type", String)
], ScheduleResponseDto.prototype, "createdAt", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ nullable: true }),
    __metadata("design:type", String)
], ScheduleResponseDto.prototype, "updatedAt", void 0);
class InfeasibleResponseDto {
    feasible;
    reason;
    static _OPENAPI_METADATA_FACTORY() {
        return { feasible: { required: true, type: () => Boolean }, reason: { required: true, type: () => String } };
    }
}
exports.InfeasibleResponseDto = InfeasibleResponseDto;
__decorate([
    (0, swagger_1.ApiProperty)(),
    __metadata("design:type", Boolean)
], InfeasibleResponseDto.prototype, "feasible", void 0);
__decorate([
    (0, swagger_1.ApiProperty)(),
    __metadata("design:type", String)
], InfeasibleResponseDto.prototype, "reason", void 0);
class ScheduleListResponseDto {
    items;
    total;
    page;
    totalPages;
    static _OPENAPI_METADATA_FACTORY() {
        return { items: { required: true, type: () => [require("./schedule.dto").ScheduleResponseDto] }, total: { required: true, type: () => Number }, page: { required: true, type: () => Number }, totalPages: { required: true, type: () => Number } };
    }
}
exports.ScheduleListResponseDto = ScheduleListResponseDto;
__decorate([
    (0, swagger_1.ApiProperty)({ type: () => [ScheduleResponseDto] }),
    __metadata("design:type", Array)
], ScheduleListResponseDto.prototype, "items", void 0);
__decorate([
    (0, swagger_1.ApiProperty)(),
    __metadata("design:type", Number)
], ScheduleListResponseDto.prototype, "total", void 0);
__decorate([
    (0, swagger_1.ApiProperty)(),
    __metadata("design:type", Number)
], ScheduleListResponseDto.prototype, "page", void 0);
__decorate([
    (0, swagger_1.ApiProperty)(),
    __metadata("design:type", Number)
], ScheduleListResponseDto.prototype, "totalPages", void 0);
class CancelResponseDto {
    id;
    status;
    updatedAt;
    static _OPENAPI_METADATA_FACTORY() {
        return { id: { required: true, type: () => String }, status: { required: true, type: () => String }, updatedAt: { required: true, type: () => String } };
    }
}
exports.CancelResponseDto = CancelResponseDto;
__decorate([
    (0, swagger_1.ApiProperty)(),
    __metadata("design:type", String)
], CancelResponseDto.prototype, "id", void 0);
__decorate([
    (0, swagger_1.ApiProperty)(),
    __metadata("design:type", String)
], CancelResponseDto.prototype, "status", void 0);
__decorate([
    (0, swagger_1.ApiProperty)(),
    __metadata("design:type", String)
], CancelResponseDto.prototype, "updatedAt", void 0);
class CompleteResponseDto {
    id;
    status;
    sessionId;
    updatedAt;
    static _OPENAPI_METADATA_FACTORY() {
        return { id: { required: true, type: () => String }, status: { required: true, type: () => String }, sessionId: { required: false, type: () => String }, updatedAt: { required: true, type: () => String } };
    }
}
exports.CompleteResponseDto = CompleteResponseDto;
__decorate([
    (0, swagger_1.ApiProperty)(),
    __metadata("design:type", String)
], CompleteResponseDto.prototype, "id", void 0);
__decorate([
    (0, swagger_1.ApiProperty)(),
    __metadata("design:type", String)
], CompleteResponseDto.prototype, "status", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ nullable: true }),
    __metadata("design:type", String)
], CompleteResponseDto.prototype, "sessionId", void 0);
__decorate([
    (0, swagger_1.ApiProperty)(),
    __metadata("design:type", String)
], CompleteResponseDto.prototype, "updatedAt", void 0);
//# sourceMappingURL=schedule.dto.js.map