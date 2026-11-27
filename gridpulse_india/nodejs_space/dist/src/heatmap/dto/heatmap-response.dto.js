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
exports.HeatmapHistoryResponseDto = exports.HeatmapResponseDto = exports.HeatmapRegionDto = void 0;
const openapi = require("@nestjs/swagger");
const swagger_1 = require("@nestjs/swagger");
class HeatmapRegionDto {
    regionCode;
    name;
    lat;
    lon;
    intensityGco2Kwh;
    geojsonBoundary;
    updatedAt;
    static _OPENAPI_METADATA_FACTORY() {
        return { regionCode: { required: true, type: () => String }, name: { required: true, type: () => String }, lat: { required: true, type: () => Number }, lon: { required: true, type: () => Number }, intensityGco2Kwh: { required: true, type: () => Number }, geojsonBoundary: { required: true, type: () => Object }, updatedAt: { required: false, type: () => String } };
    }
}
exports.HeatmapRegionDto = HeatmapRegionDto;
__decorate([
    (0, swagger_1.ApiProperty)(),
    __metadata("design:type", String)
], HeatmapRegionDto.prototype, "regionCode", void 0);
__decorate([
    (0, swagger_1.ApiProperty)(),
    __metadata("design:type", String)
], HeatmapRegionDto.prototype, "name", void 0);
__decorate([
    (0, swagger_1.ApiProperty)(),
    __metadata("design:type", Number)
], HeatmapRegionDto.prototype, "lat", void 0);
__decorate([
    (0, swagger_1.ApiProperty)(),
    __metadata("design:type", Number)
], HeatmapRegionDto.prototype, "lon", void 0);
__decorate([
    (0, swagger_1.ApiProperty)(),
    __metadata("design:type", Number)
], HeatmapRegionDto.prototype, "intensityGco2Kwh", void 0);
__decorate([
    (0, swagger_1.ApiProperty)(),
    __metadata("design:type", Object)
], HeatmapRegionDto.prototype, "geojsonBoundary", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ nullable: true }),
    __metadata("design:type", String)
], HeatmapRegionDto.prototype, "updatedAt", void 0);
class HeatmapResponseDto {
    regions;
    static _OPENAPI_METADATA_FACTORY() {
        return { regions: { required: true, type: () => [require("./heatmap-response.dto").HeatmapRegionDto] } };
    }
}
exports.HeatmapResponseDto = HeatmapResponseDto;
__decorate([
    (0, swagger_1.ApiProperty)({ type: () => [HeatmapRegionDto] }),
    __metadata("design:type", Array)
], HeatmapResponseDto.prototype, "regions", void 0);
class HeatmapHistoryResponseDto {
    regions;
    timestamp;
    static _OPENAPI_METADATA_FACTORY() {
        return { regions: { required: true, type: () => [require("./heatmap-response.dto").HeatmapRegionDto] }, timestamp: { required: true, type: () => String } };
    }
}
exports.HeatmapHistoryResponseDto = HeatmapHistoryResponseDto;
__decorate([
    (0, swagger_1.ApiProperty)({ type: () => [HeatmapRegionDto] }),
    __metadata("design:type", Array)
], HeatmapHistoryResponseDto.prototype, "regions", void 0);
__decorate([
    (0, swagger_1.ApiProperty)(),
    __metadata("design:type", String)
], HeatmapHistoryResponseDto.prototype, "timestamp", void 0);
//# sourceMappingURL=heatmap-response.dto.js.map