import { ForgotPasswordDTO } from '../../../../libs/common/dto/user/forgotPassword.dto';
import { EMAIL_VERIFICATION_TYPES } from '../../../../libs/common/enum/emailVerication.enum';
import { PrismaService } from '../../../../libs/database/prisma';
import { EncryptionService } from '../../../../libs/EncryptedData/services/encryptedData.service';
import { EmailService } from '../../../../libs/services/mailer/mail.service';
import { EmailVerificationService } from '../../../../libs/services/mailer/services/emailVerification.service';
import { ForgotPasswordService } from '../../services/forgotPassword.service';

type UserRecord = {
  id: number;
  email: string;
  firstname: string;
};

type EmailVerificationRecord = {
  token: string;
};

describe('ForgotPasswordService', () => {
  let service: ForgotPasswordService;

  let findUniqueMock: jest.Mock<Promise<UserRecord | null>, [unknown]>;
  let generateSearchableHashMock: jest.Mock<string, [string]>;
  let decryptMock: jest.Mock<string, [string]>;
  let createTokenMock: jest.Mock<
    Promise<EmailVerificationRecord>,
    [number, EMAIL_VERIFICATION_TYPES, number]
  >;
  let sendForgotPasswordEmailMock: jest.Mock<
    Promise<void>,
    [{ email: string; name: string }, string]
  >;

  let prismaMock: PrismaService;
  let encryptionServiceMock: EncryptionService;
  let emailServiceMock: EmailService;
  let emailVerificationServiceMock: EmailVerificationService;

  beforeEach(() => {
    findUniqueMock = jest.fn<Promise<UserRecord | null>, [unknown]>();
    generateSearchableHashMock = jest.fn<string, [string]>();
    decryptMock = jest.fn<string, [string]>();
    createTokenMock = jest.fn<
      Promise<EmailVerificationRecord>,
      [number, EMAIL_VERIFICATION_TYPES, number]
    >();
    sendForgotPasswordEmailMock = jest.fn<
      Promise<void>,
      [{ email: string; name: string }, string]
    >();

    prismaMock = {
      user: {
        findUnique: findUniqueMock,
      },
    } as unknown as PrismaService;

    encryptionServiceMock = {
      generateSearchableHash: generateSearchableHashMock,
      decrypt: decryptMock,
    } as unknown as EncryptionService;

    emailServiceMock = {
      sendForgotPasswordEmail: sendForgotPasswordEmailMock,
    } as unknown as EmailService;

    emailVerificationServiceMock = {
      createToken: createTokenMock,
    } as unknown as EmailVerificationService;

    service = new ForgotPasswordService(
      prismaMock,
      encryptionServiceMock,
      emailServiceMock,
      emailVerificationServiceMock,
    );
  });

  it('should execute the full forgot password flow', async () => {
    const dto: ForgotPasswordDTO = {
      email: 'USER@EMAIL.COM',
    };

    generateSearchableHashMock.mockReturnValue('hashed-email');

    findUniqueMock.mockResolvedValue({
      id: 1,
      email: 'encrypted-email',
      firstname: 'encrypted-firstname',
    });

    decryptMock
      .mockReturnValueOnce('user@email.com')
      .mockReturnValueOnce('Hudson');

    createTokenMock.mockResolvedValue({
      token: 'reset-token',
    });

    sendForgotPasswordEmailMock.mockResolvedValue(undefined);

    await service.execute(dto);

    expect(generateSearchableHashMock).toHaveBeenCalledWith('user@email.com');

    expect(findUniqueMock).toHaveBeenCalledWith({
      where: { searchableEmailHash: 'hashed-email' },
    });

    expect(decryptMock).toHaveBeenNthCalledWith(1, 'encrypted-email');
    expect(decryptMock).toHaveBeenNthCalledWith(2, 'encrypted-firstname');

    expect(createTokenMock).toHaveBeenCalledWith(
      1,
      EMAIL_VERIFICATION_TYPES.RESET_PASSWORD,
      1,
    );

    expect(sendForgotPasswordEmailMock).toHaveBeenCalledWith(
      { email: 'user@email.com', name: 'Hudson' },
      'reset-token',
    );
  });

  it('should return without throwing when user is not found', async () => {
    const dto: ForgotPasswordDTO = {
      email: 'missing@email.com',
    };

    generateSearchableHashMock.mockReturnValue('hashed-email');
    findUniqueMock.mockResolvedValue(null);

    await expect(service.execute(dto)).resolves.toBeUndefined();

    expect(generateSearchableHashMock).toHaveBeenCalledWith(
      'missing@email.com',
    );
    expect(findUniqueMock).toHaveBeenCalledWith({
      where: { searchableEmailHash: 'hashed-email' },
    });

    expect(decryptMock).not.toHaveBeenCalled();
    expect(createTokenMock).not.toHaveBeenCalled();
    expect(sendForgotPasswordEmailMock).not.toHaveBeenCalled();
  });

  it('should stop the flow when createToken fails', async () => {
    const dto: ForgotPasswordDTO = {
      email: 'user@email.com',
    };

    generateSearchableHashMock.mockReturnValue('hashed-email');

    findUniqueMock.mockResolvedValue({
      id: 1,
      email: 'encrypted-email',
      firstname: 'encrypted-firstname',
    });

    decryptMock
      .mockReturnValueOnce('user@email.com')
      .mockReturnValueOnce('Hudson');

    createTokenMock.mockImplementation(() => {
      throw new Error('token error');
    });

    await expect(service.execute(dto)).rejects.toThrow('token error');

    expect(sendForgotPasswordEmailMock).not.toHaveBeenCalled();
  });

  it('should stop the flow when sendForgotPasswordEmail fails', async () => {
    const dto: ForgotPasswordDTO = {
      email: 'user@email.com',
    };

    generateSearchableHashMock.mockReturnValue('hashed-email');

    findUniqueMock.mockResolvedValue({
      id: 1,
      email: 'encrypted-email',
      firstname: 'encrypted-firstname',
    });

    decryptMock
      .mockReturnValueOnce('user@email.com')
      .mockReturnValueOnce('Hudson');

    createTokenMock.mockResolvedValue({
      token: 'reset-token',
    });

    sendForgotPasswordEmailMock.mockImplementation(() => {
      throw new Error('mail error');
    });

    await expect(service.execute(dto)).rejects.toThrow('mail error');
  });
});
