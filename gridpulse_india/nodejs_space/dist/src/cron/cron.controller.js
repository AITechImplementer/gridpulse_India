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
exports.CronController = void 0;
const openapi = require("@nestjs/swagger");
const common_1 = require("@nestjs/common");
const swagger_1 = require("@nestjs/swagger");
const cron_service_1 = require("./cron.service");
const jwt_auth_guard_1 = require("../auth/jwt-auth.guard");
const config_1 = require("@nestjs/config");
let CronController = class CronController {
    cronService;
    config;
    constructor(cronService, config) {
        this.cronService = cronService;
        this.config = config;
    }
    validateApiKey(apiKey) {
        const expected = this.config.get('CRON_API_KEY') ?? 'gridpulse-cron-secret-key';
        if (apiKey !== expected) {
            throw new common_1.UnauthorizedException('Invalid API key');
        }
    }
    async ingestCarbonData(apiKey) {
        this.validateApiKey(apiKey);
        return this.cronService.runDataIngestion();
    }
    async scanNotifications(apiKey) {
        this.validateApiKey(apiKey);
        return this.cronService.runNotificationScanner();
    }
};
exports.CronController = CronController;
__decorate([
    (0, jwt_auth_guard_1.Public)(),
    (0, common_1.Post)('ingest-carbon-data'),
    openapi.ApiResponse({ status: 201, type: require("./dto/cron-response.dto").CronRunResponseDto }),
    __param(0, (0, common_1.Headers)('x-api-key')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], CronController.prototype, "ingestCarbonData", null);
__decorate([
    (0, jwt_auth_guard_1.Public)(),
    (0, common_1.Post)('scan-notifications'),
    openapi.ApiResponse({ status: 201, type: require("./dto/cron-response.dto").NotificationCronResponseDto }),
    __param(0, (0, common_1.Headers)('x-api-key')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], CronController.prototype, "scanNotifications", null);
exports.CronController = CronController = __decorate([
    (0, swagger_1.ApiTags)('Cron'),
    (0, common_1.Controller)('api/jobs'),
    __metadata("design:paramtypes", [cron_service_1.CronService,
        config_1.ConfigService])
], CronController);
//# sourceMappingURL=cron.controller.js.map