import { PushTokensService } from './push-tokens.service';
import { RegisterPushTokenDto, PushTokenResponseDto } from './dto/push-token.dto';
export declare class PushTokensController {
    private pushTokensService;
    constructor(pushTokensService: PushTokensService);
    register(req: any, dto: RegisterPushTokenDto): Promise<PushTokenResponseDto>;
    remove(token: string): Promise<PushTokenResponseDto>;
}
