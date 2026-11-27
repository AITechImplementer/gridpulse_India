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
exports.HeatmapController = void 0;
const openapi = require("@nestjs/swagger");
const common_1 = require("@nestjs/common");
const swagger_1 = require("@nestjs/swagger");
const heatmap_service_1 = require("./heatmap.service");
const jwt_auth_guard_1 = require("../auth/jwt-auth.guard");
let HeatmapController = class HeatmapController {
    heatmapService;
    constructor(heatmapService) {
        this.heatmapService = heatmapService;
    }
    async getHeatmap() {
        return this.heatmapService.getHeatmap();
    }
    async getHeatmapHistory(timestamp) {
        return this.heatmapService.getHeatmapHistory(timestamp ?? new Date().toISOString());
    }
};
exports.HeatmapController = HeatmapController;
__decorate([
    (0, jwt_auth_guard_1.Public)(),
    (0, common_1.Get)(),
    openapi.ApiResponse({ status: 200, type: require("./dto/heatmap-response.dto").HeatmapResponseDto }),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", Promise)
], HeatmapController.prototype, "getHeatmap", null);
__decorate([
    openapi.ApiQuery({ name: "timestamp", required: false }),
    (0, jwt_auth_guard_1.Public)(),
    (0, common_1.Get)('history'),
    openapi.ApiResponse({ status: 200, type: require("./dto/heatmap-response.dto").HeatmapHistoryResponseDto }),
    __param(0, (0, common_1.Query)('timestamp')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], HeatmapController.prototype, "getHeatmapHistory", null);
exports.HeatmapController = HeatmapController = __decorate([
    (0, swagger_1.ApiTags)('Heatmap'),
    (0, common_1.Controller)('api/heatmap'),
    __metadata("design:paramtypes", [heatmap_service_1.HeatmapService])
], HeatmapController);
//# sourceMappingURL=heatmap.controller.js.map