import { PrismaService } from '../prisma/prisma.service';
import { RegisterPushTokenDto } from './dto/push-token.dto';
export declare class PushTokensService {
    private prisma;
    private readonly logger;
    constructor(prisma: PrismaService);
    register(userId: string, dto: RegisterPushTokenDto): Promise<{
        success: boolean;
    }>;
    remove(token: string): Promise<{
        success: boolean;
    }>;
}
