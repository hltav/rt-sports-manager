import { Test, TestingModule } from '@nestjs/testing';
import { UnauthorizedException } from '@nestjs/common';
import { SignInService } from '../../services';
import { CryptoService } from './../../../../libs/crypto/services/crypto.service';
import { UsersService } from './../../../../modules/users/users.service';
import { JwtPayload } from '../../dto/jwt-payload.dto';
import { EncryptionService } from './../../../../libs/EncryptedData/services/encryptedData.service';

describe('SignInService - Unit', () => {
  let service: SignInService;
  let usersService: UsersService;
  let cryptoService: CryptoService;

  beforeAll(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        SignInService,
        {
          provide: UsersService,
          useValue: {
            findOneByEmailSystem: jest.fn(),
            updateRefreshToken: jest.fn(),
          },
        },
        {
          provide: CryptoService,
          useValue: {
            comparePassword: jest.fn(),
            hashPassword: jest.fn(),
            signJwt: jest.fn((payload: JwtPayload) => 'token-' + payload.sub),
          },
        },
        {
          provide: EncryptionService,
          useValue: {
            generateSearchableHash: jest.fn((value: string) => `hash:${value}`),
            decrypt: jest.fn((value: string) =>
              value.replace(/^encrypted:/, ''),
            ),
          },
        },
      ],
    }).compile();

    service = module.get(SignInService);
    usersService = module.get(UsersService);
    cryptoService = module.get(CryptoService);
  });

  it('should sign in successfully with correct credentials', async () => {
    (usersService.findOneByEmailSystem as jest.Mock).mockResolvedValue({
      id: 1,
      email: 'encrypted:test@example.com',
      searchableEmailHash: 'hash:test@example.com',
      password: 'hashed-password',
      firstname: 'encrypted:Test',
      lastname: 'encrypted:User',
      nickname: 'encrypted:testuser',
      role: 'USER',
      isActive: true,
      clientData: null,
    });
    (cryptoService.comparePassword as jest.Mock).mockResolvedValue(true);
    (cryptoService.hashPassword as jest.Mock).mockResolvedValue(
      'hashed-refresh',
    );

    const result = await service.execute('test@example.com', 'password');

    expect(result.accessToken).toBe('token-1');
    expect(result.refreshToken).toBe('token-1');
    expect(result.user.email).toBe('test@example.com');
    // eslint-disable-next-line @typescript-eslint/unbound-method
    expect(usersService.updateRefreshToken).toHaveBeenCalledWith(
      1,
      'hashed-refresh',
    );
  });

  it('should throw UnauthorizedException for incorrect password', async () => {
    (usersService.findOneByEmailSystem as jest.Mock).mockResolvedValue({
      id: 1,
      email: 'encrypted:test@example.com',
      searchableEmailHash: 'hash:test@example.com',
      password: 'hashed-password',
      firstname: 'encrypted:Test',
      lastname: 'encrypted:User',
      nickname: 'encrypted:testuser',
      role: 'USER',
      isActive: true,
      clientData: null,
    });
    (cryptoService.comparePassword as jest.Mock).mockResolvedValue(false);

    await expect(service.execute('test@example.com', 'wrong')).rejects.toThrow(
      UnauthorizedException,
    );
  });

  it('should throw UnauthorizedException for non-existing email', async () => {
    (usersService.findOneByEmailSystem as jest.Mock).mockResolvedValue(null);

    await expect(
      service.execute('nouser@example.com', 'password'),
    ).rejects.toThrow(UnauthorizedException);
  });

  it('should throw UnauthorizedException for user without password', async () => {
    (usersService.findOneByEmailSystem as jest.Mock).mockResolvedValue({
      id: 1,
      email: 'encrypted:test@example.com',
      searchableEmailHash: 'hash:test@example.com',
      password: '',
      firstname: 'encrypted:Test',
      lastname: 'encrypted:User',
      nickname: 'encrypted:testuser',
      role: 'USER',
      isActive: true,
      clientData: null,
    });

    await expect(
      service.execute('test@example.com', 'password'),
    ).rejects.toThrow(UnauthorizedException);
  });

  it('should throw UnauthorizedException for inactive user', async () => {
    (usersService.findOneByEmailSystem as jest.Mock).mockResolvedValue({
      id: 1,
      email: 'encrypted:test@example.com',
      searchableEmailHash: 'hash:test@example.com',
      password: 'hashed-password',
      firstname: 'encrypted:Test',
      lastname: 'encrypted:User',
      nickname: 'encrypted:testuser',
      role: 'USER',
      isActive: false,
      clientData: null,
    });

    await expect(
      service.execute('test@example.com', 'password'),
    ).rejects.toThrow(UnauthorizedException);
  });
});
