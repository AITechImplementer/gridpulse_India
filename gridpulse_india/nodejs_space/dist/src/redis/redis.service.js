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
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
var RedisService_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.RedisService = void 0;
const common_1 = require("@nestjs/common");
const config_1 = require("@nestjs/config");
const ioredis_1 = __importDefault(require("ioredis"));
let RedisService = RedisService_1 = class RedisService {
    config;
    logger = new common_1.Logger(RedisService_1.name);
    client = null;
    connectionFailed = false;
    constructor(config) {
        this.config = config;
    }
    getClient() {
        if (this.connectionFailed)
            return null;
        if (!this.client) {
            const url = this.config.get('REDIS_URL');
            if (!url) {
                this.logger.warn('REDIS_URL not set, caching disabled');
                this.connectionFailed = true;
                return null;
            }
            try {
                this.client = new ioredis_1.default(url, { maxRetriesPerRequest: 1, lazyConnect: true, connectTimeout: 3000 });
                this.client.on('error', (err) => {
                    this.logger.warn(`Redis error: ${err.message}`);
                });
                this.client.connect().catch(() => {
                    this.connectionFailed = true;
                    this.client = null;
                });
            }
            catch {
                this.connectionFailed = true;
                return null;
            }
        }
        return this.client;
    }
    async get(key) {
        try {
            const c = this.getClient();
            if (!c)
                return null;
            return await c.get(key);
        }
        catch {
            return null;
        }
    }
    async set(key, value, ttlSeconds) {
        try {
            const c = this.getClient();
            if (!c)
                return;
            if (ttlSeconds) {
                await c.setex(key, ttlSeconds, value);
            }
            else {
                await c.set(key, value);
            }
        }
        catch {
        }
    }
    async del(key) {
        try {
            const c = this.getClient();
            if (!c)
                return;
            await c.del(key);
        }
        catch {
        }
    }
    async onModuleDestroy() {
        if (this.client) {
            await this.client.quit().catch(() => { });
        }
    }
};
exports.RedisService = RedisService;
exports.RedisService = RedisService = RedisService_1 = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [config_1.ConfigService])
], RedisService);
//# sourceMappingURL=redis.service.js.map