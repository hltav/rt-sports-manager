import { Injectable } from '@nestjs/common';
import { BetResult, BetStatus } from 'src/generated/prisma/client';
import { CreateBetDTO, UpdateBetDTO } from './dto/create-event.dto';
import { CreateBetService } from './services/createBet.service';
import { DeleteBetService } from './services/deleteBet.service';
import { GetBetService } from './services/getBet.service';
import { UpdateBetService } from './services/updateBet.service';
import { BetWithLegs } from './services/createBet.service';

@Injectable()
export class EventsService {
  constructor(
    private readonly createService: CreateBetService,
    private readonly updateService: UpdateBetService,
    private readonly deleteService: DeleteBetService,
    private readonly getService: GetBetService,
  ) {}

  // ==================== CREATE ====================
  async createBet(data: CreateBetDTO, userId: number): Promise<BetWithLegs> {
    return this.createService.createBet(data, userId);
  }

  // ==================== READ ====================
  async getBetById(id: number): Promise<BetWithLegs> {
    return this.getService.getBetById(id);
  }

  async getBetsByUser(userId: number): Promise<BetWithLegs[]> {
    return this.getService.getBetsByUser(userId);
  }

  async getBetsByBankroll(bankrollId: number): Promise<BetWithLegs[]> {
    return this.getService.getBetsByBankroll(bankrollId);
  }

  async getBetsWithFilters(filters: {
    userId?: number;
    bankrollId?: number;
    status?: BetStatus;
    result?: BetResult;
    sport?: string;
  }): Promise<BetWithLegs[]> {
    return this.getService.getBetsWithFilters(filters);
  }

  // ==================== UPDATE ====================
  async updateBet(data: UpdateBetDTO): Promise<BetWithLegs> {
    return this.updateService.updateBet(data);
  }

  // ==================== DELETE ====================
  async deleteBet(
    betId: number,
  ): Promise<{ message: string; deletedBet: BetWithLegs }> {
    return this.deleteService.deleteBet(betId);
  }

  async deleteBets(betIds: number[]): Promise<{
    message: string;
    deletedCount: number;
    errors: Array<{ betId: number; error: string }>;
  }> {
    return this.deleteService.deleteBets(betIds);
  }

  async voidBet(betId: number, reason?: string): Promise<BetWithLegs> {
    return this.deleteService.voidBet(betId, reason);
  }
}
