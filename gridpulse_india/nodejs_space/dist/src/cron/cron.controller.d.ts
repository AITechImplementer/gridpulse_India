import { CronService } from './cron.service';
import { ConfigService } from '@nestjs/config';
import { CronRunResponseDto, NotificationCronResponseDto } from './dto/cron-response.dto';
export declare class CronController {
    private cronService;
    private config;
    constructor(cronService: CronService, config: ConfigService);
    private validateApiKey;
    ingestCarbonData(apiKey?: string): Promise<CronRunResponseDto>;
    scanNotifications(apiKey?: string): Promise<NotificationCronResponseDto>;
}
