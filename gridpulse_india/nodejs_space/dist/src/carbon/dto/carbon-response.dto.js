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
exports.GenerationMixResponseDto = exports.ForecastResponseDto = exports.ForecastPointDto = exports.HistoryResponseDto = exports.HistoryDataPointDto = exports.RegionCurrentDetailDto = exports.AllRegionsCurrentDto = exports.RegionIntensityDto = exports.GenerationMixDto = void 0;
const openapi = require("@nestjs/swagger");
const swagger_1 = require("@nestjs/swagger");
class GenerationMixDto {
    solar;
    wind;
    hydro;
    nuclear;
    coal;
    gas;
    biomass;
    imports;
    static _OPENAPI_METADATA_FACTORY() {
        return { solar: { required: true, type: () => Number }, wind: { required: true, type: () => Number }, hydro: { required: true, type: () => Number }, nuclear: { required: true, type: () => Number }, coal: { required: true, type: () => Number }, gas: { required: true, type: () => Number }, biomass: { required: true, type: () => Number }, imports: { required: true, type: () => Number } };
    }
}
exports.GenerationMixDto = GenerationMixDto;
__decorate([
    (0, swagger_1.ApiProperty)(),
    __metadata("design:type", Number)
], GenerationMixDto.prototype, "solar", void 0);
__decorate([
    (0, swagger_1.ApiProperty)(),
    __metadata("design:type", Number)
], GenerationMixDto.prototype, "wind", void 0);
__decorate([
    (0, swagger_1.ApiProperty)(),
    __metadata("design:type", Number)
], GenerationMixDto.prototype, "hydro", void 0);
__decorate([
    (0, swagger_1.ApiProperty)(),
    __metadata("design:type", Number)
], GenerationMixDto.prototype, "nuclear", void 0);
__decorate([
    (0, swagger_1.ApiProperty)(),
    __metadata("design:type", Number)
], GenerationMixDto.prototype, "coal", void 0);
__decorate([
    (0, swagger_1.ApiProperty)(),
    __metadata("design:type", Number)
], GenerationMixDto.prototype, "gas", void 0);
__decorate([
    (0, swagger_1.ApiProperty)(),
    __metadata("design:type", Number)
], GenerationMixDto.prototype, "biomass", void 0);
__decorate([
    (0, swagger_1.ApiProperty)(),
    __metadata("design:type", Number)
], GenerationMixDto.prototype, "imports", void 0);
class RegionIntensityDto {
    regionCode;
    name;
    intensityGco2Kwh;
    updatedAt;
    static _OPENAPI_METADATA_FACTORY() {
        return { regionCode: { required: true, type: () => String }, name: { required: true, type: () => String }, intensityGco2Kwh: { required: true, type: () => Number }, updatedAt: { required: true, type: () => String } };
    }
}
exports.RegionIntensityDto = RegionIntensityDto;
__decorate([
    (0, swagger_1.ApiProperty)(),
    __metadata("design:type", String)
], RegionIntensityDto.prototype, "regionCode", void 0);
__decorate([
    (0, swagger_1.ApiProperty)(),
    __metadata("design:type", String)
], RegionIntensityDto.prototype, "name", void 0);
__decorate([
    (0, swagger_1.ApiProperty)(),
    __metadata("design:type", Number)
], RegionIntensityDto.prototype, "intensityGco2Kwh", void 0);
__decorate([
    (0, swagger_1.ApiProperty)(),
    __metadata("design:type", String)
], RegionIntensityDto.prototype, "updatedAt", void 0);
class AllRegionsCurrentDto {
    regions;
    static _OPENAPI_METADATA_FACTORY() {
        return { regions: { required: true, type: () => [require("./carbon-response.dto").RegionIntensityDto] } };
    }
}
exports.AllRegionsCurrentDto = AllRegionsCurrentDto;
__decorate([
    (0, swagger_1.ApiProperty)({ type: () => [RegionIntensityDto] }),
    __metadata("design:type", Array)
], AllRegionsCurrentDto.prototype, "regions", void 0);
class RegionCurrentDetailDto {
    regionCode;
    name;
    intensityGco2Kwh;
    generationMix;
    updatedAt;
    static _OPENAPI_METADATA_FACTORY() {
        return { regionCode: { required: true, type: () => String }, name: { required: true, type: () => String }, intensityGco2Kwh: { required: true, type: () => Number }, generationMix: { required: true, type: () => require("./carbon-response.dto").GenerationMixDto }, updatedAt: { required: true, type: () => String } };
    }
}
exports.RegionCurrentDetailDto = RegionCurrentDetailDto;
__decorate([
    (0, swagger_1.ApiProperty)(),
    __metadata("design:type", String)
], RegionCurrentDetailDto.prototype, "regionCode", void 0);
__decorate([
    (0, swagger_1.ApiProperty)(),
    __metadata("design:type", String)
], RegionCurrentDetailDto.prototype, "name", void 0);
__decorate([
    (0, swagger_1.ApiProperty)(),
    __metadata("design:type", Number)
], RegionCurrentDetailDto.prototype, "intensityGco2Kwh", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ type: () => GenerationMixDto }),
    __metadata("design:type", GenerationMixDto)
], RegionCurrentDetailDto.prototype, "generationMix", void 0);
__decorate([
    (0, swagger_1.ApiProperty)(),
    __metadata("design:type", String)
], RegionCurrentDetailDto.prototype, "updatedAt", void 0);
class HistoryDataPointDto {
    timestamp;
    intensityGco2Kwh;
    static _OPENAPI_METADATA_FACTORY() {
        return { timestamp: { required: true, type: () => String }, intensityGco2Kwh: { required: true, type: () => Number } };
    }
}
exports.HistoryDataPointDto = HistoryDataPointDto;
__decorate([
    (0, swagger_1.ApiProperty)(),
    __metadata("design:type", String)
], HistoryDataPointDto.prototype, "timestamp", void 0);
__decorate([
    (0, swagger_1.ApiProperty)(),
    __metadata("design:type", Number)
], HistoryDataPointDto.prototype, "intensityGco2Kwh", void 0);
class HistoryResponseDto {
    regionCode;
    dataPoints;
    static _OPENAPI_METADATA_FACTORY() {
        return { regionCode: { required: true, type: () => String }, dataPoints: { required: true, type: () => [require("./carbon-response.dto").HistoryDataPointDto] } };
    }
}
exports.HistoryResponseDto = HistoryResponseDto;
__decorate([
    (0, swagger_1.ApiProperty)(),
    __metadata("design:type", String)
], HistoryResponseDto.prototype, "regionCode", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ type: () => [HistoryDataPointDto] }),
    __metadata("design:type", Array)
], HistoryResponseDto.prototype, "dataPoints", void 0);
class ForecastPointDto {
    timestamp;
    intensityGco2Kwh;
    static _OPENAPI_METADATA_FACTORY() {
        return { timestamp: { required: true, type: () => String }, intensityGco2Kwh: { required: true, type: () => Number } };
    }
}
exports.ForecastPointDto = ForecastPointDto;
__decorate([
    (0, swagger_1.ApiProperty)(),
    __metadata("design:type", String)
], ForecastPointDto.prototype, "timestamp", void 0);
__decorate([
    (0, swagger_1.ApiProperty)(),
    __metadata("design:type", Number)
], ForecastPointDto.prototype, "intensityGco2Kwh", void 0);
class ForecastResponseDto {
    regionCode;
    forecastPoints;
    generatedAt;
    isMockData;
    static _OPENAPI_METADATA_FACTORY() {
        return { regionCode: { required: true, type: () => String }, forecastPoints: { required: true, type: () => [require("./carbon-response.dto").ForecastPointDto] }, generatedAt: { required: true, type: () => String }, isMockData: { required: true, type: () => Boolean } };
    }
}
exports.ForecastResponseDto = ForecastResponseDto;
__decorate([
    (0, swagger_1.ApiProperty)(),
    __metadata("design:type", String)
], ForecastResponseDto.prototype, "regionCode", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ type: () => [ForecastPointDto] }),
    __metadata("design:type", Array)
], ForecastResponseDto.prototype, "forecastPoints", void 0);
__decorate([
    (0, swagger_1.ApiProperty)(),
    __metadata("design:type", String)
], ForecastResponseDto.prototype, "generatedAt", void 0);
__decorate([
    (0, swagger_1.ApiProperty)(),
    __metadata("design:type", Boolean)
], ForecastResponseDto.prototype, "isMockData", void 0);
class GenerationMixResponseDto {
    regionCode;
    mix;
    updatedAt;
    static _OPENAPI_METADATA_FACTORY() {
        return { regionCode: { required: true, type: () => String }, mix: { required: true, type: () => require("./carbon-response.dto").GenerationMixDto }, updatedAt: { required: true, type: () => String } };
    }
}
exports.GenerationMixResponseDto = GenerationMixResponseDto;
__decorate([
    (0, swagger_1.ApiProperty)(),
    __metadata("design:type", String)
], GenerationMixResponseDto.prototype, "regionCode", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ type: () => GenerationMixDto }),
    __metadata("design:type", GenerationMixDto)
], GenerationMixResponseDto.prototype, "mix", void 0);
__decorate([
    (0, swagger_1.ApiProperty)(),
    __metadata("design:type", String)
], GenerationMixResponseDto.prototype, "updatedAt", void 0);
//# sourceMappingURL=carbon-response.dto.js.map