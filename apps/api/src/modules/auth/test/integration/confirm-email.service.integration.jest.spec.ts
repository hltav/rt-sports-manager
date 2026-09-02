// import { afterAll, beforeAll, describe, expect, it, jest } from '@jest/globals';
// import { BadRequestException } from '@nestjs/common';
// import { Test, TestingModule } from '@nestjs/testing';
// import { EmailVerificationType } from 'src/generated/prisma/client';
// import { randomUUID } from 'crypto';
// import { addMinutes } from 'date-fns';
// import { PrismaService } from '../../../../libs/database';
// import { EmailService } from '../../../../libs/services/mailer/mail.service';
// import { ConfirmEmailService } from '../../services';

// const createEmailHash = (email: string): string => {
//   return `hash_${email}`;
// };

// // Crie um mock type-safe
// const mockEmailService = {
//   sendWelcomeEmail: jest.fn(() => Promise.resolve(true)),
// };

// describe('ConfirmEmailService - Integration', () => {
//   let service: ConfirmEmailService;
//   let prisma: PrismaService;
//   let mailService: typeof mockEmailService;

//   beforeAll(async () => {
//     const module: TestingModule = await Test.createTestingModule({
//       providers: [
//         ConfirmEmailService,
//         PrismaService,
//         {
//           provide: EmailService,
//           useValue: mockEmailService,
//         },
//       ],
//     }).compile();

//     service = module.get<ConfirmEmailService>(ConfirmEmailService);
//     prisma = module.get<PrismaService>(PrismaService);
//     mailService = module.get(EmailService);

//     await prisma.emailVerification.deleteMany();
//     await prisma.user.deleteMany();
//   });

//   afterAll(async () => {
//     await prisma.$disconnect();
//   });

//   it('should confirm email successfully with valid token', async () => {
//     const user = await prisma.user.create({
//       data: {
//         firstname: 'Test',
//         lastname: 'User',
//         nickname: 'testuser',
//         email: 'test@example.com',
//         password: 'hashed-password',
//         searchableEmailHash: createEmailHash('test@example.com'),
//       },
//     });

//     const token = randomUUID();
//     const expiresAt = addMinutes(new Date(), 30);

//     await prisma.emailVerification.create({
//       data: {
//         userId: user.id,
//         token,
//         expiresAt,
//         type: EmailVerificationType.EMAIL_CONFIRMATION,
//       },
//     });

//     await service.execute(token);

//     const updatedUser = await prisma.user.findUnique({
//       where: { id: user.id },
//     });
//     expect(updatedUser?.emailVerifiedAt).toBeInstanceOf(Date);

//     const verification = await prisma.emailVerification.findUnique({
//       where: { token },
//     });
//     expect(verification).toBeNull();

//     expect(mailService.sendWelcomeEmail).toHaveBeenCalled();
//   });

//   it('should throw BadRequestException for invalid token', async () => {
//     await expect(service.execute('invalid-token')).rejects.toThrow(
//       BadRequestException,
//     );
//   });

//   it('should throw BadRequestException for expired token', async () => {
//     const user = await prisma.user.create({
//       data: {
//         firstname: 'Expired',
//         lastname: 'User',
//         nickname: 'expireduser',
//         email: 'expired@example.com',
//         password: 'hashed-password',
//         searchableEmailHash: createEmailHash('expired@example.com'),
//       },
//     });

//     const token = randomUUID();
//     const expiresAt = addMinutes(new Date(), -10);

//     await prisma.emailVerification.create({
//       data: {
//         userId: user.id,
//         token,
//         expiresAt,
//         type: EmailVerificationType.EMAIL_CONFIRMATION,
//       },
//     });

//     await expect(service.execute(token)).rejects.toThrow(BadRequestException);
//   });
// });

import { BadRequestException } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import { PrismaService } from '../../../../libs/database/prisma/prisma.service';
import { EncryptionService } from '../../../../libs/EncryptedData/services/encryptedData.service';
import { EmailService } from '../../../../libs/services/mailer/mail.service';
import { ConfirmEmailService } from '../../services/confirmEmail.service';

type VerificationRecord = {
  token: string;
  expiresAt: Date;
  userId: number;
  user: {
    id: number;
    email: string;
    firstname: string;
  };
};

type UserUpdateArgs = {
  where: { id: number };
  data: { emailVerifiedAt: Date };
};

type UserUpdateResult = {
  id: number;
  emailVerifiedAt: Date;
};

type DeleteResult = {
  token: string;
};

describe('ConfirmEmailService - integration', () => {
  let service: ConfirmEmailService;

  let findFirstMock: jest.Mock<Promise<VerificationRecord | null>, [unknown]>;
  let deleteMock: jest.Mock<Promise<DeleteResult>, [unknown]>;
  let updateMock: jest.Mock<Promise<UserUpdateResult>, [unknown]>;
  let sendWelcomeEmailMock: jest.Mock<Promise<void>, [unknown]>;
  let decryptMock: jest.Mock<string, [string]>;

  beforeEach(async () => {
    findFirstMock = jest.fn<Promise<VerificationRecord | null>, [unknown]>();
    deleteMock = jest.fn<Promise<DeleteResult>, [unknown]>();
    updateMock = jest.fn<Promise<UserUpdateResult>, [unknown]>();
    sendWelcomeEmailMock = jest.fn<Promise<void>, [unknown]>();
    decryptMock = jest.fn<string, [string]>();

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        ConfirmEmailService,
        {
          provide: PrismaService,
          useValue: {
            emailVerification: {
              findFirst: findFirstMock,
              delete: deleteMock,
            },
            user: {
              update: updateMock,
            },
          },
        },
        {
          provide: EmailService,
          useValue: {
            sendWelcomeEmail: sendWelcomeEmailMock,
          },
        },
        {
          provide: EncryptionService,
          useValue: {
            decrypt: decryptMock,
          },
        },
      ],
    }).compile();

    service = module.get<ConfirmEmailService>(ConfirmEmailService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  it('should execute the full confirmation flow', async () => {
    const token = 'valid-token';
    const futureDate = new Date(Date.now() + 60_000);

    findFirstMock.mockResolvedValue({
      token,
      expiresAt: futureDate,
      userId: 1,
      user: {
        id: 1,
        email: 'encrypted-email',
        firstname: 'encrypted-name',
      },
    });

    updateMock.mockResolvedValue({
      id: 1,
      emailVerifiedAt: new Date(),
    });

    deleteMock.mockResolvedValue({
      token,
    });

    decryptMock
      .mockReturnValueOnce('user@email.com')
      .mockReturnValueOnce('Hudson');

    sendWelcomeEmailMock.mockResolvedValue(undefined);

    await service.execute(token);

    expect(findFirstMock).toHaveBeenCalledWith({
      where: { token },
      include: { user: true },
    });

    expect(updateMock).toHaveBeenCalledTimes(1);

    const firstCall = updateMock.mock.calls[0];
    expect(firstCall).toBeDefined();

    if (!firstCall) {
      throw new Error('Expected updateMock to have been called.');
    }

    const [updateArgs] = firstCall as [UserUpdateArgs];

    expect(updateArgs.where).toEqual({ id: 1 });
    expect(updateArgs.data.emailVerifiedAt).toBeInstanceOf(Date);

    expect(deleteMock).toHaveBeenCalledWith({
      where: { token },
    });

    expect(decryptMock).toHaveBeenNthCalledWith(1, 'encrypted-email');
    expect(decryptMock).toHaveBeenNthCalledWith(2, 'encrypted-name');

    expect(sendWelcomeEmailMock).toHaveBeenCalledWith({
      email: 'user@email.com',
      name: 'Hudson',
    });
  });

  it('should throw BadRequestException when verification is not found', async () => {
    findFirstMock.mockResolvedValue(null);

    await expect(service.execute('invalid-token')).rejects.toThrow(
      BadRequestException,
    );
    await expect(service.execute('invalid-token')).rejects.toThrow(
      'Invalid or expired token',
    );

    expect(updateMock).not.toHaveBeenCalled();
    expect(deleteMock).not.toHaveBeenCalled();
    expect(sendWelcomeEmailMock).not.toHaveBeenCalled();
  });

  it('should throw BadRequestException when token is expired', async () => {
    findFirstMock.mockResolvedValue({
      token: 'expired-token',
      expiresAt: new Date(Date.now() - 60_000),
      userId: 1,
      user: {
        id: 1,
        email: 'encrypted-email',
        firstname: 'encrypted-name',
      },
    });

    await expect(service.execute('expired-token')).rejects.toThrow(
      BadRequestException,
    );
    await expect(service.execute('expired-token')).rejects.toThrow(
      'Invalid or expired token',
    );

    expect(updateMock).not.toHaveBeenCalled();
    expect(deleteMock).not.toHaveBeenCalled();
    expect(sendWelcomeEmailMock).not.toHaveBeenCalled();
  });

  it('should stop the flow when user update fails', async () => {
    const token = 'valid-token';

    findFirstMock.mockResolvedValue({
      token,
      expiresAt: new Date(Date.now() + 60_000),
      userId: 1,
      user: {
        id: 1,
        email: 'encrypted-email',
        firstname: 'encrypted-name',
      },
    });

    updateMock.mockRejectedValue(new Error('database error'));

    await expect(service.execute(token)).rejects.toThrow('database error');

    expect(deleteMock).not.toHaveBeenCalled();
    expect(sendWelcomeEmailMock).not.toHaveBeenCalled();
  });

  it('should stop the flow when delete fails', async () => {
    const token = 'valid-token';

    findFirstMock.mockResolvedValue({
      token,
      expiresAt: new Date(Date.now() + 60_000),
      userId: 1,
      user: {
        id: 1,
        email: 'encrypted-email',
        firstname: 'encrypted-name',
      },
    });

    updateMock.mockResolvedValue({
      id: 1,
      emailVerifiedAt: new Date(),
    });

    deleteMock.mockRejectedValue(new Error('delete error'));

    await expect(service.execute(token)).rejects.toThrow('delete error');

    expect(sendWelcomeEmailMock).not.toHaveBeenCalled();
  });
});
