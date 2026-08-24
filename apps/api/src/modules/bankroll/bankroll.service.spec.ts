import { PrismaService } from './../../libs/database/prisma';
import { Test, TestingModule } from '@nestjs/testing';
import { BankrollService } from './bankroll.service';
import { CreateBankrollService } from './core/services/create-bankroll.service';
import { DeleteBankrollService } from './core/services/delete-bankroll.service';
import { FindBankrollService } from './core/services/find-bankroll.service';
import { UpdateBankrollService } from './core/services/update-bankroll.service';

describe('BankrollService', () => {
  let service: BankrollService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        BankrollService,
        PrismaService,
        CreateBankrollService,
        FindBankrollService,
        UpdateBankrollService,
        DeleteBankrollService,
      ],
    }).compile();

    service = module.get<BankrollService>(BankrollService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });
});
