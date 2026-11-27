import { Injectable, Logger } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { RegisterPushTokenDto } from './dto/push-token.dto';

@Injectable()
export class PushTokensService {
  private readonly logger = new Logger(PushTokensService.name);

  constructor(private prisma: PrismaService) {}

  async register(userId: string, dto: RegisterPushTokenDto) {
    await this.prisma.pushToken.upsert({
      where: { token: dto.token },
      update: { userId, deviceType: dto.deviceType },
      create: { userId, token: dto.token, deviceType: dto.deviceType },
    });
    return { success: true };
  }

  async remove(token: string) {
    await this.prisma.pushToken.deleteMany({ where: { token } });
    return { success: true };
  }
}
