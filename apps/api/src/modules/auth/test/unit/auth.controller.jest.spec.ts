// import { beforeEach, describe, expect, it, jest } from '@jest/globals';
// import { MailerService } from '@nestjs-modules/mailer';
// import { ConfigModule, ConfigService } from '@nestjs/config';
// import { JwtService } from '@nestjs/jwt';
// import { Test, TestingModule } from '@nestjs/testing';
// import { CryptoService } from './../../../../libs/crypto/services/crypto.service';
// import { JwtHandlerService } from './../../../../libs/crypto/services/jwt.service';
// import { PasswordService } from './../../../../libs/crypto/services/password.service';
// import { PrismaService } from './../../../../libs/database/prisma';
// import { EncryptionService } from './../../../../libs/EncryptedData/services/encryptedData.service';
// import { EmailService } from './../../../../libs/services/mailer/mail.service';
// import { UsersService } from './../../../users/users.service';
// import { AuthController } from './../../auth.controller';
// import { AuthService } from './../../auth.service';
// import {
//   ConfirmEmailService,
//   ForgotPasswordService,
//   RefreshTokenService,
//   RegisterUserService,
//   ResetPasswordService,
//   SignInService,
//   SignOutService,
// } from './../../services';
// import { ResendEmailConfirmationService } from './../../services/resendEmailConfirmation.service';
// import { SignInVerifyService } from './../../services/signInVerify.service';

// describe('AuthController', () => {
//   let controller: AuthController;

//   beforeEach(async () => {
//     const module: TestingModule = await Test.createTestingModule({
//       controllers: [AuthController],
//       providers: [
//         AuthService,
//         {
//           provide: PrismaService,
//           useValue: {},
//         },
//         {
//           provide: UsersService,
//           useValue: {
//             findOne: jest.fn(),
//             create: jest.fn(),
//           },
//         },
//         {
//           provide: JwtService,
//           useValue: {
//             sign: jest.fn().mockReturnValue('mock-token'),
//           },
//         },
//         {
//           provide: MailerService,
//           useValue: {
//             sendMail: jest.fn(),
//           },
//         },
//         CryptoService,
//         RegisterUserService,
//         SignInService,
//         SignInVerifyService,
//         SignOutService,
//         RefreshTokenService,
//         ForgotPasswordService,
//         PasswordService,
//         JwtHandlerService,
//         EmailService,
//         ConfigModule,
//         ConfigService,
//         ConfirmEmailService,
//         ResetPasswordService,
//         ResendEmailConfirmationService,
//         EncryptionService,
//       ],
//     }).compile();

//     controller = module.get<AuthController>(AuthController);
//   });

//   it('should be defined', () => {
//     expect(controller).toBeDefined();
//   });
// });

import { beforeEach, describe, expect, it, jest } from '@jest/globals';
import { Test, TestingModule } from '@nestjs/testing';
import { FastifyReply } from 'fastify';
import { AuthController } from './../../auth.controller';
import { AuthService } from './../../auth.service';
import { AuthCookieService } from './../../services/authCookies.service';

describe('AuthController', () => {
  let controller: AuthController;
  let signInMock: jest.MockedFunction<AuthService['signIn']>;
  let refreshTokenMock: jest.MockedFunction<AuthService['refreshToken']>;
  let setAuthCookiesMock: jest.Mock;
  let sendMock: jest.Mock;
  let reply: FastifyReply;

  beforeEach(async () => {
    signInMock = jest.fn<AuthService['signIn']>();
    refreshTokenMock = jest.fn<AuthService['refreshToken']>();
    setAuthCookiesMock = jest.fn();

    const module: TestingModule = await Test.createTestingModule({
      controllers: [AuthController],
      providers: [
        {
          provide: AuthService,
          useValue: {
            register: jest.fn(),
            signIn: signInMock,
            signInVerify: jest.fn(),
            signOut: jest.fn(),
            confirmeEmail: jest.fn(),
            resendConfirmeEmail: jest.fn(),
            forgotPassword: jest.fn(),
            resetPassword: jest.fn(),
            refreshToken: refreshTokenMock,
          },
        },
        {
          provide: AuthCookieService,
          useValue: {
            setAuthCookies: setAuthCookiesMock,
            clearAuthCookies: jest.fn(),
          },
        },
      ],
    }).compile();

    controller = module.get<AuthController>(AuthController);
    sendMock = jest.fn();
    reply = { send: sendMock } as unknown as FastifyReply;
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });

  it('should set auth cookies and omit refresh token from login response body', async () => {
    signInMock.mockResolvedValue({
      accessToken: 'access-token-value',
      refreshToken: 'refresh-token-value',
      user: {
        id: 1,
        email: 'user@example.com',
        role: 'USER',
      },
    } as Awaited<ReturnType<AuthService['signIn']>>);

    await controller.login(
      'user@example.com',
      'secret',
      {} as Parameters<AuthController['login']>[2],
      reply,
    );

    expect(setAuthCookiesMock).toHaveBeenCalledWith(reply, {
      accessToken: 'access-token-value',
      refreshToken: 'refresh-token-value',
    });
    expect(sendMock).toHaveBeenCalledWith({
      accessToken: 'access-token-value',
      user: { id: 1, email: 'user@example.com', role: 'USER' },
    });
    expect(sendMock.mock.calls[0]?.[0]).not.toHaveProperty('refreshToken');
  });

  it('should refresh auth cookies without returning tokens in response body', async () => {
    refreshTokenMock.mockResolvedValue({
      accessToken: 'new-access-token',
      refreshToken: 'new-refresh-token',
    });

    await controller.refresh(
      {
        cookies: { refresh_token: 'old-refresh-token' },
      } as unknown as Parameters<AuthController['refresh']>[0],
      reply,
    );

    expect(refreshTokenMock).toHaveBeenCalledWith('old-refresh-token');
    expect(setAuthCookiesMock).toHaveBeenCalledWith(reply, {
      accessToken: 'new-access-token',
      refreshToken: 'new-refresh-token',
    });
    expect(sendMock).toHaveBeenCalledWith({
      message: 'Token renovado com sucesso',
    });
    expect(sendMock.mock.calls[0]?.[0]).not.toHaveProperty('refreshToken');
    expect(sendMock.mock.calls[0]?.[0]).not.toHaveProperty('accessToken');
  });
});
