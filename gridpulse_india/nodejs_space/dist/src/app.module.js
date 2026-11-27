"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.AppModule = void 0;
const common_1 = require("@nestjs/common");
const config_1 = require("@nestjs/config");
const core_1 = require("@nestjs/core");
const prisma_module_1 = require("./prisma/prisma.module");
const redis_module_1 = require("./redis/redis.module");
const auth_module_1 = require("./auth/auth.module");
const carbon_module_1 = require("./carbon/carbon.module");
const heatmap_module_1 = require("./heatmap/heatmap.module");
const vehicles_module_1 = require("./vehicles/vehicles.module");
const schedules_module_1 = require("./schedules/schedules.module");
const dashboard_module_1 = require("./dashboard/dashboard.module");
const admin_module_1 = require("./admin/admin.module");
const push_tokens_module_1 = require("./push-tokens/push-tokens.module");
const cron_module_1 = require("./cron/cron.module");
const jwt_auth_guard_1 = require("./auth/jwt-auth.guard");
let AppModule = class AppModule {
};
exports.AppModule = AppModule;
exports.AppModule = AppModule = __decorate([
    (0, common_1.Module)({
        imports: [
            config_1.ConfigModule.forRoot({ isGlobal: true }),
            prisma_module_1.PrismaModule,
            redis_module_1.RedisModule,
            auth_module_1.AuthModule,
            carbon_module_1.CarbonModule,
            heatmap_module_1.HeatmapModule,
            vehicles_module_1.VehiclesModule,
            schedules_module_1.SchedulesModule,
            dashboard_module_1.DashboardModule,
            admin_module_1.AdminModule,
            push_tokens_module_1.PushTokensModule,
            cron_module_1.CronModule,
        ],
        providers: [
            { provide: core_1.APP_GUARD, useClass: jwt_auth_guard_1.JwtAuthGuard },
        ],
    })
], AppModule);
//# sourceMappingURL=app.module.js.map