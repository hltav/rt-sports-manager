import { ExecutionContext, ForbiddenException } from '@nestjs/common';
import { EmailVerifiedGuard } from '../../guards/verifiedEmail.guard';

describe('EmailVerifiedGuard', () => {
  let guard: EmailVerifiedGuard;

  const makeContext = (user: unknown): ExecutionContext =>
    ({
      switchToHttp: jest.fn().mockReturnValue({
        getRequest: jest.fn().mockReturnValue({ user }),
      }),
    }) as unknown as ExecutionContext;

  beforeEach(() => {
    guard = new EmailVerifiedGuard();
    jest.clearAllMocks();
  });

  it('should return true when user email is verified', () => {
    const context = makeContext({
      emailVerification: {
        verified: true,
      },
    });

    const result = guard.canActivate(context);

    expect(result).toBe(true);
  });

  it('should throw ForbiddenException when user email is not verified', () => {
    const context = makeContext({
      emailVerification: {
        verified: false,
      },
    });

    expect(() => guard.canActivate(context)).toThrow(ForbiddenException);
    expect(() => guard.canActivate(context)).toThrow(
      'Confirme seu e-mail para acessar essa funcionalidade.',
    );
  });

  it('should throw ForbiddenException when user is undefined', () => {
    const context = makeContext(undefined);

    expect(() => guard.canActivate(context)).toThrow(ForbiddenException);
    expect(() => guard.canActivate(context)).toThrow(
      'Confirme seu e-mail para acessar essa funcionalidade.',
    );
  });

  it('should throw ForbiddenException when emailVerification is undefined', () => {
    const context = makeContext({});

    expect(() => guard.canActivate(context)).toThrow(ForbiddenException);
    expect(() => guard.canActivate(context)).toThrow(
      'Confirme seu e-mail para acessar essa funcionalidade.',
    );
  });
});
