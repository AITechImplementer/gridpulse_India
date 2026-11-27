import { Controller, Get, Patch, Post, Param, Query, UseGuards, Request as Req, ParseIntPipe } from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import { AdminService } from './admin.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { Roles, RolesGuard } from '../auth/roles.guard';
import {
  AdminUserListResponseDto, ToggleActiveResponseDto,
  HealthResponseDto, RetrainResponseDto, AuditLogListResponseDto,
} from './dto/admin-response.dto';

@ApiTags('Admin')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles('admin')
@Controller('api/admin')
export class AdminController {
  constructor(private adminService: AdminService) {}

  @Get('users')
  async getUsers(
    @Query('page', new ParseIntPipe({ optional: true })) page?: number,
    @Query('limit', new ParseIntPipe({ optional: true })) limit?: number,
    @Query('search') search?: string,
  ): Promise<AdminUserListResponseDto> {
    return this.adminService.getUsers(page ?? 1, limit ?? 20, search);
  }

  @Patch('users/:id/deactivate')
  async deactivateUser(@Req() req: any, @Param('id') id: string): Promise<ToggleActiveResponseDto> {
    return this.adminService.deactivateUser(req.user.id, id);
  }

  @Patch('users/:id/activate')
  async activateUser(@Req() req: any, @Param('id') id: string): Promise<ToggleActiveResponseDto> {
    return this.adminService.activateUser(req.user.id, id);
  }

  @Get('health')
  async getHealth(): Promise<HealthResponseDto> {
    return this.adminService.getHealth();
  }

  @Post('retrain')
  async triggerRetrain(@Req() req: any): Promise<RetrainResponseDto> {
    return this.adminService.triggerRetrain(req.user.id);
  }

  @Get('audit-logs')
  async getAuditLogs(
    @Query('page', new ParseIntPipe({ optional: true })) page?: number,
    @Query('limit', new ParseIntPipe({ optional: true })) limit?: number,
    @Query('action') action?: string,
  ): Promise<AuditLogListResponseDto> {
    return this.adminService.getAuditLogs(page ?? 1, limit ?? 20, action);
  }
}
