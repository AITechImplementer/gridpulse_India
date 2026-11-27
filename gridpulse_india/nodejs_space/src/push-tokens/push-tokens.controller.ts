import { Controller, Post, Delete, Body, Param, UseGuards, Request as Req } from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import { PushTokensService } from './push-tokens.service';
import { RegisterPushTokenDto, PushTokenResponseDto } from './dto/push-token.dto';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';

@ApiTags('Push Tokens')
@UseGuards(JwtAuthGuard)
@Controller('api/push-tokens')
export class PushTokensController {
  constructor(private pushTokensService: PushTokensService) {}

  @Post()
  async register(@Req() req: any, @Body() dto: RegisterPushTokenDto): Promise<PushTokenResponseDto> {
    return this.pushTokensService.register(req.user.id, dto);
  }

  @Delete(':token')
  async remove(@Param('token') token: string): Promise<PushTokenResponseDto> {
    return this.pushTokensService.remove(token);
  }
}
