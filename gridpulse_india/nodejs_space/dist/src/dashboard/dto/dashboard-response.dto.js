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
exports.TimelineResponseDto = exports.TimelinePointDto = exports.SavingsSummaryDto = exports.SessionListResponseDto = exports.SessionItemDto = void 0;
const openapi = require("@nestjs/swagger");
const swagger_1 = require("@nestjs/swagger");
class SessionItemDto {
    id;
    scheduleId;
    regionCode;
    vehicleName;
    startTime;
    endTime;
    energyDeliveredKwh;
    carbonSavedGrams;
    createdAt;
    static _OPENAPI_METADATA_FACTORY() {
        return { id: { required: true, type: () => String }, scheduleId: { required: true, type: () => String }, regionCode: { required: true, type: () => String, nullable: true }, vehicleName: { required: true, type: () => String, nullable: true }, startTime: { required: true, type: () => String }, endTime: { required: true, type: () => String }, energyDeliveredKwh: { required: true, type: () => Number }, carbonSavedGrams: { required: true, type: () => Number }, createdAt: { required: true, type: () => String } };
    }
}
exports.SessionItemDto = SessionItemDto;
__decorate([
    (0, swagger_1.ApiProperty)(),
    __metadata("design:type", String)
], SessionItemDto.prototype, "id", void 0);
__decorate([
    (0, swagger_1.ApiProperty)(),
    __metadata("design:type", String)
], SessionItemDto.prototype, "scheduleId", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ nullable: true }),
    __metadata("design:type", Object)
], SessionItemDto.prototype, "regionCode", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ nullable: true }),
    __metadata("design:type", Object)
], SessionItemDto.prototype, "vehicleName", void 0);
__decorate([
    (0, swagger_1.ApiProperty)(),
    __metadata("design:type", String)
], SessionItemDto.prototype, "startTime", void 0);
__decorate([
    (0, swagger_1.ApiProperty)(),
    __metadata("design:type", String)
], SessionItemDto.prototype, "endTime", void 0);
__decorate([
    (0, swagger_1.ApiProperty)(),
    __metadata("design:type", Number)
], SessionItemDto.prototype, "energyDeliveredKwh", void 0);
__decorate([
    (0, swagger_1.ApiProperty)(),
    __metadata("design:type", Number)
], SessionItemDto.prototype, "carbonSavedGrams", void 0);
__decorate([
    (0, swagger_1.ApiProperty)(),
    __metadata("design:type", String)
], SessionItemDto.prototype, "createdAt", void 0);
class SessionListResponseDto {
    items;
    total;
    page;
    totalPages;
    static _OPENAPI_METADATA_FACTORY() {
        return { items: { required: true, type: () => [require("./dashboard-response.dto").SessionItemDto] }, total: { required: true, type: () => Number }, page: { required: true, type: () => Number }, totalPages: { required: true, type: () => Number } };
    }
}
exports.SessionListResponseDto = SessionListResponseDto;
__decorate([
    (0, swagger_1.ApiProperty)({ type: () => [SessionItemDto] }),
    __metadata("design:type", Array)
], SessionListResponseDto.prototype, "items", void 0);
__decorate([
    (0, swagger_1.ApiProperty)(),
    __metadata("design:type", Number)
], SessionListResponseDto.prototype, "total", void 0);
__decorate([
    (0, swagger_1.ApiProperty)(),
    __metadata("design:type", Number)
], SessionListResponseDto.prototype, "page", void 0);
__decorate([
    (0, swagger_1.ApiProperty)(),
    __metadata("design:type", Number)
], SessionListResponseDto.prototype, "totalPages", void 0);
class SavingsSummaryDto {
    totalCarbonSavedGrams;
    totalSessions;
    totalEnergyKwh;
    averageSavingsPerSession;
    static _OPENAPI_METADATA_FACTORY() {
        return { totalCarbonSavedGrams: { required: true, type: () => Number }, totalSessions: { required: true, type: () => Number }, totalEnergyKwh: { required: true, type: () => Number }, averageSavingsPerSession: { required: true, type: () => Number } };
    }
}
exports.SavingsSummaryDto = SavingsSummaryDto;
__decorate([
    (0, swagger_1.ApiProperty)(),
    __metadata("design:type", Number)
], SavingsSummaryDto.prototype, "totalCarbonSavedGrams", void 0);
__decorate([
    (0, swagger_1.ApiProperty)(),
    __metadata("design:type", Number)
], SavingsSummaryDto.prototype, "totalSessions", void 0);
__decorate([
    (0, swagger_1.ApiProperty)(),
    __metadata("design:type", Number)
], SavingsSummaryDto.prototype, "totalEnergyKwh", void 0);
__decorate([
    (0, swagger_1.ApiProperty)(),
    __metadata("design:type", Number)
], SavingsSummaryDto.prototype, "averageSavingsPerSession", void 0);
class TimelinePointDto {
    date;
    cumulativeCarbonSavedGrams;
    static _OPENAPI_METADATA_FACTORY() {
        return { date: { required: true, type: () => String }, cumulativeCarbonSavedGrams: { required: true, type: () => Number } };
    }
}
exports.TimelinePointDto = TimelinePointDto;
__decorate([
    (0, swagger_1.ApiProperty)(),
    __metadata("design:type", String)
], TimelinePointDto.prototype, "date", void 0);
__decorate([
    (0, swagger_1.ApiProperty)(),
    __metadata("design:type", Number)
], TimelinePointDto.prototype, "cumulativeCarbonSavedGrams", void 0);
class TimelineResponseDto {
    dataPoints;
    static _OPENAPI_METADATA_FACTORY() {
        return { dataPoints: { required: true, type: () => [require("./dashboard-response.dto").TimelinePointDto] } };
    }
}
exports.TimelineResponseDto = TimelineResponseDto;
__decorate([
    (0, swagger_1.ApiProperty)({ type: () => [TimelinePointDto] }),
    __metadata("design:type", Array)
], TimelineResponseDto.prototype, "dataPoints", void 0);
//# sourceMappingURL=dashboard-response.dto.js.map