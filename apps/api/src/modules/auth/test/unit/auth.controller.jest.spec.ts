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
import { AuthController } from './../../auth.controller';
import { AuthService } from './../../auth.service';
import { AuthCookieService } from './../../services/authCookies.service';

describe('AuthController', () => {
  let controller: AuthController;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [AuthController],
      providers: [
        {
          provide: AuthService,
          useValue: {
            register: jest.fn(),
            signIn: jest.fn(),
            signInVerify: jest.fn(),
            signOut: jest.fn(),
            confirmeEmail: jest.fn(),
            resendConfirmeEmail: jest.fn(),
            forgotPassword: jest.fn(),
            resetPassword: jest.fn(),
            refreshToken: jest.fn(),
          },
        },
        {
          provide: AuthCookieService,
          useValue: {
            setAuthCookies: jest.fn(),
            clearAuthCookies: jest.fn(),
          },
        },
      ],
    }).compile();

    controller = module.get<AuthController>(AuthController);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });
});
