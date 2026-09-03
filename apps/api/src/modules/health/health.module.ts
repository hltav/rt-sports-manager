import { Module } from '@nestjs/common';
import { TerminusModule } from '@nestjs/terminus';
import { HealthController } from './health.controller';
import { PrismaModule } from './../../libs/database/prisma/prisma.module';
import { ProcessingModule } from '../processing/processing.module';

@Module({
  imports: [TerminusModule, PrismaModule, ProcessingModule],
  controllers: [HealthController],
})
export class HealthModule {}
