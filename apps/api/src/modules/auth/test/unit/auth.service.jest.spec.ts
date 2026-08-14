import { beforeEach, describe, expect, it } from '@jest/globals';
import { Test, TestingModule } from '@nestjs/testing';
import { AuthService } from '../../auth.service';
import {
  ConfirmEmailService,
  ForgotPasswordService,
  RefreshTokenService,
  RegisterUserService,
  ResetPasswordService,
  SignInService,
  SignOutService,
} from '../../services';
import { ResendEmailConfirmationService } from '../../services/resendEmailConfirmation.service';
import { SignInVerifyService } from '../../services/signInVerify.service';

describe('AuthService', () => {
  let service: AuthService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        AuthService,
        { provide: RegisterUserService, useValue: {} },
        { provide: SignInService, useValue: {} },
        { provide: SignInVerifyService, useValue: {} },
        { provide: SignOutService, useValue: {} },
        { provide: ForgotPasswordService, useValue: {} },
        { provide: RefreshTokenService, useValue: {} },
        { provide: ResetPasswordService, useValue: {} },
        { provide: ConfirmEmailService, useValue: {} },
        { provide: ResendEmailConfirmationService, useValue: {} },
      ],
    }).compile();

    service = module.get<AuthService>(AuthService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });
});
