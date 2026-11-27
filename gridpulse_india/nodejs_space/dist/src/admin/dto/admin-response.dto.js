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
exports.AuditLogListResponseDto = exports.AuditLogItemDto = exports.RetrainResponseDto = exports.HealthResponseDto = exports.DataSourceStatusDto = exports.ToggleActiveResponseDto = exports.AdminUserListResponseDto = exports.AdminUserDto = void 0;
const openapi = require("@nestjs/swagger");
const swagger_1 = require("@nestjs/swagger");
class AdminUserDto {
    id;
    email;
    name;
    role;
    isActive;
    vehicleCount;
    scheduleCount;
    createdAt;
    static _OPENAPI_METADATA_FACTORY() {
        return { id: { required: true, type: () => String }, email: { required: true, type: () => String }, name: { required: true, type: () => String }, role: { required: true, type: () => String }, isActive: { required: true, type: () => Boolean }, vehicleCount: { required: true, type: () => Number }, scheduleCount: { required: true, type: () => Number }, createdAt: { required: true, type: () => String } };
    }
}
exports.AdminUserDto = AdminUserDto;
__decorate([
    (0, swagger_1.ApiProperty)(),
    __metadata("design:type", String)
], AdminUserDto.prototype, "id", void 0);
__decorate([
    (0, swagger_1.ApiProperty)(),
    __metadata("design:type", String)
], AdminUserDto.prototype, "email", void 0);
__decorate([
    (0, swagger_1.ApiProperty)(),
    __metadata("design:type", String)
], AdminUserDto.prototype, "name", void 0);
__decorate([
    (0, swagger_1.ApiProperty)(),
    __metadata("design:type", String)
], AdminUserDto.prototype, "role", void 0);
__decorate([
    (0, swagger_1.ApiProperty)(),
    __metadata("design:type", Boolean)
], AdminUserDto.prototype, "isActive", void 0);
__decorate([
    (0, swagger_1.ApiProperty)(),
    __metadata("design:type", Number)
], AdminUserDto.prototype, "vehicleCount", void 0);
__decorate([
    (0, swagger_1.ApiProperty)(),
    __metadata("design:type", Number)
], AdminUserDto.prototype, "scheduleCount", void 0);
__decorate([
    (0, swagger_1.ApiProperty)(),
    __metadata("design:type", String)
], AdminUserDto.prototype, "createdAt", void 0);
class AdminUserListResponseDto {
    items;
    total;
    page;
    totalPages;
    static _OPENAPI_METADATA_FACTORY() {
        return { items: { required: true, type: () => [require("./admin-response.dto").AdminUserDto] }, total: { required: true, type: () => Number }, page: { required: true, type: () => Number }, totalPages: { required: true, type: () => Number } };
    }
}
exports.AdminUserListResponseDto = AdminUserListResponseDto;
__decorate([
    (0, swagger_1.ApiProperty)({ type: () => [AdminUserDto] }),
    __metadata("design:type", Array)
], AdminUserListResponseDto.prototype, "items", void 0);
__decorate([
    (0, swagger_1.ApiProperty)(),
    __metadata("design:type", Number)
], AdminUserListResponseDto.prototype, "total", void 0);
__decorate([
    (0, swagger_1.ApiProperty)(),
    __metadata("design:type", Number)
], AdminUserListResponseDto.prototype, "page", void 0);
__decorate([
    (0, swagger_1.ApiProperty)(),
    __metadata("design:type", Number)
], AdminUserListResponseDto.prototype, "totalPages", void 0);
class ToggleActiveResponseDto {
    id;
    isActive;
    updatedAt;
    static _OPENAPI_METADATA_FACTORY() {
        return { id: { required: true, type: () => String }, isActive: { required: true, type: () => Boolean }, updatedAt: { required: true, type: () => String } };
    }
}
exports.ToggleActiveResponseDto = ToggleActiveResponseDto;
__decorate([
    (0, swagger_1.ApiProperty)(),
    __metadata("design:type", String)
], ToggleActiveResponseDto.prototype, "id", void 0);
__decorate([
    (0, swagger_1.ApiProperty)(),
    __metadata("design:type", Boolean)
], ToggleActiveResponseDto.prototype, "isActive", void 0);
__decorate([
    (0, swagger_1.ApiProperty)(),
    __metadata("design:type", String)
], ToggleActiveResponseDto.prototype, "updatedAt", void 0);
class DataSourceStatusDto {
    name;
    status;
    lastFetchAt;
    static _OPENAPI_METADATA_FACTORY() {
        return { name: { required: true, type: () => String }, status: { required: true, type: () => String }, lastFetchAt: { required: true, type: () => String, nullable: true } };
    }
}
exports.DataSourceStatusDto = DataSourceStatusDto;
__decorate([
    (0, swagger_1.ApiProperty)(),
    __metadata("design:type", String)
], DataSourceStatusDto.prototype, "name", void 0);
__decorate([
    (0, swagger_1.ApiProperty)(),
    __metadata("design:type", String)
], DataSourceStatusDto.prototype, "status", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ nullable: true }),
    __metadata("design:type", Object)
], DataSourceStatusDto.prototype, "lastFetchAt", void 0);
class HealthResponseDto {
    apiUptime;
    dataSources;
    lastCronRunAt;
    static _OPENAPI_METADATA_FACTORY() {
        return { apiUptime: { required: true, type: () => String }, dataSources: { required: true, type: () => [require("./admin-response.dto").DataSourceStatusDto] }, lastCronRunAt: { required: true, type: () => String, nullable: true } };
    }
}
exports.HealthResponseDto = HealthResponseDto;
__decorate([
    (0, swagger_1.ApiProperty)(),
    __metadata("design:type", String)
], HealthResponseDto.prototype, "apiUptime", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ type: () => [DataSourceStatusDto] }),
    __metadata("design:type", Array)
], HealthResponseDto.prototype, "dataSources", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ nullable: true }),
    __metadata("design:type", Object)
], HealthResponseDto.prototype, "lastCronRunAt", void 0);
class RetrainResponseDto {
    success;
    message;
    triggeredAt;
    static _OPENAPI_METADATA_FACTORY() {
        return { success: { required: true, type: () => Boolean }, message: { required: true, type: () => String }, triggeredAt: { required: true, type: () => String } };
    }
}
exports.RetrainResponseDto = RetrainResponseDto;
__decorate([
    (0, swagger_1.ApiProperty)(),
    __metadata("design:type", Boolean)
], RetrainResponseDto.prototype, "success", void 0);
__decorate([
    (0, swagger_1.ApiProperty)(),
    __metadata("design:type", String)
], RetrainResponseDto.prototype, "message", void 0);
__decorate([
    (0, swagger_1.ApiProperty)(),
    __metadata("design:type", String)
], RetrainResponseDto.prototype, "triggeredAt", void 0);
class AuditLogItemDto {
    id;
    adminUserName;
    action;
    targetType;
    targetId;
    details;
    createdAt;
    static _OPENAPI_METADATA_FACTORY() {
        return { id: { required: true, type: () => String }, adminUserName: { required: true, type: () => String, nullable: true }, action: { required: true, type: () => String }, targetType: { required: true, type: () => String }, targetId: { required: true, type: () => String }, details: { required: true, type: () => Object }, createdAt: { required: true, type: () => String } };
    }
}
exports.AuditLogItemDto = AuditLogItemDto;
__decorate([
    (0, swagger_1.ApiProperty)(),
    __metadata("design:type", String)
], AuditLogItemDto.prototype, "id", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ nullable: true }),
    __metadata("design:type", Object)
], AuditLogItemDto.prototype, "adminUserName", void 0);
__decorate([
    (0, swagger_1.ApiProperty)(),
    __metadata("design:type", String)
], AuditLogItemDto.prototype, "action", void 0);
__decorate([
    (0, swagger_1.ApiProperty)(),
    __metadata("design:type", String)
], AuditLogItemDto.prototype, "targetType", void 0);
__decorate([
    (0, swagger_1.ApiProperty)(),
    __metadata("design:type", String)
], AuditLogItemDto.prototype, "targetId", void 0);
__decorate([
    (0, swagger_1.ApiProperty)(),
    __metadata("design:type", Object)
], AuditLogItemDto.prototype, "details", void 0);
__decorate([
    (0, swagger_1.ApiProperty)(),
    __metadata("design:type", String)
], AuditLogItemDto.prototype, "createdAt", void 0);
class AuditLogListResponseDto {
    items;
    total;
    page;
    totalPages;
    static _OPENAPI_METADATA_FACTORY() {
        return { items: { required: true, type: () => [require("./admin-response.dto").AuditLogItemDto] }, total: { required: true, type: () => Number }, page: { required: true, type: () => Number }, totalPages: { required: true, type: () => Number } };
    }
}
exports.AuditLogListResponseDto = AuditLogListResponseDto;
__decorate([
    (0, swagger_1.ApiProperty)({ type: () => [AuditLogItemDto] }),
    __metadata("design:type", Array)
], AuditLogListResponseDto.prototype, "items", void 0);
__decorate([
    (0, swagger_1.ApiProperty)(),
    __metadata("design:type", Number)
], AuditLogListResponseDto.prototype, "total", void 0);
__decorate([
    (0, swagger_1.ApiProperty)(),
    __metadata("design:type", Number)
], AuditLogListResponseDto.prototype, "page", void 0);
__decorate([
    (0, swagger_1.ApiProperty)(),
    __metadata("design:type", Number)
], AuditLogListResponseDto.prototype, "totalPages", void 0);
//# sourceMappingURL=admin-response.dto.js.map