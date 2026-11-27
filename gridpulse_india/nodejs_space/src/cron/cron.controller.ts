import { Controller, Post, Headers, UnauthorizedException } from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import { CronService } from './cron.service';
import { Public } from '../auth/jwt-auth.guard';
import { ConfigService } from '@nestjs/config';
import { CronRunResponseDto, NotificationCronResponseDto } from './dto/cron-response.dto';

@ApiTags('Cron')
@Controller('api/jobs')
export class CronController {
  constructor(
    private cronService: CronService,
    private config: ConfigService,
  ) {}

  private validateApiKey(apiKey?: string) {
    const expected = this.config.get<string>('CRON_API_KEY') ?? 'gridpulse-cron-secret-key';
    if (apiKey !== expected) {
      throw new UnauthorizedException('Invalid API key');
    }
  }

  @Public()
  @Post('ingest-carbon-data')
  async ingestCarbonData(@Headers('x-api-key') apiKey?: string): Promise<CronRunResponseDto> {
    this.validateApiKey(apiKey);
    return this.cronService.runDataIngestion();
  }

  @Public()
  @Post('scan-notifications')
  async scanNotifications(@Headers('x-api-key') apiKey?: string): Promise<NotificationCronResponseDto> {
    this.validateApiKey(apiKey);
    return this.cronService.runNotificationScanner();
  }
}
