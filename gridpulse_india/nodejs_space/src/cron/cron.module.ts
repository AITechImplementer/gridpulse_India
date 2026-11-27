import { Module } from '@nestjs/common';
import { CronController } from './cron.controller';
import { CronService } from './cron.service';
import { CarbonModule } from '../carbon/carbon.module';

@Module({
  imports: [CarbonModule],
  controllers: [CronController],
  providers: [CronService],
})
export class CronModule {}
