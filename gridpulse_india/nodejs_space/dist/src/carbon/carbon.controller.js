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
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.CarbonController = void 0;
const openapi = require("@nestjs/swagger");
const common_1 = require("@nestjs/common");
const swagger_1 = require("@nestjs/swagger");
const carbon_service_1 = require("./carbon.service");
const jwt_auth_guard_1 = require("../auth/jwt-auth.guard");
let CarbonController = class CarbonController {
    carbonService;
    constructor(carbonService) {
        this.carbonService = carbonService;
    }
    async getAllCurrent() {
        return this.carbonService.getAllCurrentIntensities();
    }
    async getRegionCurrent(regionCode) {
        return this.carbonService.getCurrentForRegion(regionCode.toUpperCase());
    }
    async getHistory(regionCode, from, to) {
        return this.carbonService.getHistory(regionCode.toUpperCase(), from, to);
    }
    async getForecast(regionCode) {
        return this.carbonService.getForecast(regionCode.toUpperCase());
    }
    async getGenerationMix(regionCode) {
        return this.carbonService.getGenerationMix(regionCode.toUpperCase());
    }
};
exports.CarbonController = CarbonController;
__decorate([
    (0, jwt_auth_guard_1.Public)(),
    (0, common_1.Get)('current'),
    openapi.ApiResponse({ status: 200, type: require("./dto/carbon-response.dto").AllRegionsCurrentDto }),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", Promise)
], CarbonController.prototype, "getAllCurrent", null);
__decorate([
    (0, jwt_auth_guard_1.Public)(),
    (0, common_1.Get)('current/:regionCode'),
    openapi.ApiResponse({ status: 200, type: require("./dto/carbon-response.dto").RegionCurrentDetailDto }),
    __param(0, (0, common_1.Param)('regionCode')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], CarbonController.prototype, "getRegionCurrent", null);
__decorate([
    openapi.ApiQuery({ name: "from", required: false }),
    openapi.ApiQuery({ name: "to", required: false }),
    (0, jwt_auth_guard_1.Public)(),
    (0, common_1.Get)('history/:regionCode'),
    openapi.ApiResponse({ status: 200, type: require("./dto/carbon-response.dto").HistoryResponseDto }),
    __param(0, (0, common_1.Param)('regionCode')),
    __param(1, (0, common_1.Query)('from')),
    __param(2, (0, common_1.Query)('to')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String, String]),
    __metadata("design:returntype", Promise)
], CarbonController.prototype, "getHistory", null);
__decorate([
    (0, jwt_auth_guard_1.Public)(),
    (0, common_1.Get)('forecast/:regionCode'),
    openapi.ApiResponse({ status: 200, type: require("./dto/carbon-response.dto").ForecastResponseDto }),
    __param(0, (0, common_1.Param)('regionCode')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], CarbonController.prototype, "getForecast", null);
__decorate([
    (0, jwt_auth_guard_1.Public)(),
    (0, common_1.Get)('generation-mix/:regionCode'),
    openapi.ApiResponse({ status: 200, type: require("./dto/carbon-response.dto").GenerationMixResponseDto }),
    __param(0, (0, common_1.Param)('regionCode')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], CarbonController.prototype, "getGenerationMix", null);
exports.CarbonController = CarbonController = __decorate([
    (0, swagger_1.ApiTags)('Carbon'),
    (0, common_1.Controller)('api/carbon'),
    __metadata("design:paramtypes", [carbon_service_1.CarbonService])
], CarbonController);
//# sourceMappingURL=carbon.controller.js.map