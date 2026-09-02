import { Controller, Post, UseGuards } from '@nestjs/common';
import { ResultSchedulerService } from '../services/resultScheduler.service';
import { JwtAuthGuard, RolesGuard, Roles } from './../../../libs';
import { Role } from 'src/generated/prisma/client';

@Controller('admin/results')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles(Role.SUPER_ADMIN, Role.ADMIN)
export class ResultsController {
  constructor(private readonly resultScheduler: ResultSchedulerService) {}

  @Post('force-sync')
  async forceSyncAll() {
    return await this.resultScheduler.triggerManualUpdate();
  }

  @Post('forceSyncDirect')
  async forceSyncAllUpdate() {
    return await this.resultScheduler.triggerManualUpdateDirect();
  }

  @Post('force-api-sync') async forceApiSportsSync() {
    await this.resultScheduler.triggerApiSportsUpdate();
    return { message: 'API-Sports sync triggered', timestamp: new Date() };
  }

  @Post('forceSyncApiSports') async forceApiSportsUpdate() {
    await this.resultScheduler.triggerApiSportsUpdateSync();
    return { message: 'API-Sports sync triggered', timestamp: new Date() };
  }
}
