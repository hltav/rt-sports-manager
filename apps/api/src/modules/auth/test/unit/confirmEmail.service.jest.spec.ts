import { BadRequestException } from '@nestjs/common';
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

type UserUpdateResult = {
  id: number;
  emailVerifiedAt: Date;
};

type DeleteResult = {
  token: string;
};

describe('ConfirmEmailService', () => {
  let service: ConfirmEmailService;

  let findFirstMock: jest.Mock<Promise<VerificationRecord | null>, [unknown]>;
  let deleteMock: jest.Mock<Promise<DeleteResult>, [unknown]>;
  let updateMock: jest.Mock<Promise<UserUpdateResult>, [unknown]>;
  let sendWelcomeEmailMock: jest.Mock<Promise<void>, [unknown]>;
  let decryptMock: jest.Mock<string, [string]>;

  let prismaMock: PrismaService;
  let emailServiceMock: EmailService;
  let encryptionServiceMock: EncryptionService;

  beforeEach(() => {
    findFirstMock = jest.fn<Promise<VerificationRecord | null>, [unknown]>();
    deleteMock = jest.fn<Promise<DeleteResult>, [unknown]>();
    updateMock = jest.fn<Promise<UserUpdateResult>, [unknown]>();
    sendWelcomeEmailMock = jest.fn<Promise<void>, [unknown]>();
    decryptMock = jest.fn<string, [string]>();

    prismaMock = {
      emailVerification: {
        findFirst: findFirstMock,
        delete: deleteMock,
      },
      user: {
        update: updateMock,
      },
    } as unknown as PrismaService;

    emailServiceMock = {
      sendWelcomeEmail: sendWelcomeEmailMock,
    } as unknown as EmailService;

    encryptionServiceMock = {
      decrypt: decryptMock,
    } as unknown as EncryptionService;

    service = new ConfirmEmailService(
      prismaMock,
      emailServiceMock,
      encryptionServiceMock,
    );
  });

  it('should confirm email, delete verification and send welcome email', async () => {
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

    type UpdateArgs = {
      where: { id: number };
      data: { emailVerifiedAt: Date };
    };

    const firstCall = updateMock.mock.calls[0];
    expect(firstCall).toBeDefined();

    if (!firstCall) {
      throw new Error('Expected updateMock to have been called.');
    }

    const [updateArgs] = firstCall as [UpdateArgs];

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

  it('should stop flow if user update fails', async () => {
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

  it('should stop flow if delete fails', async () => {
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
