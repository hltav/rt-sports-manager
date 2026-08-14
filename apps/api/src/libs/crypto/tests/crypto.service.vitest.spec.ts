import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { JwtPayload } from '../../../modules/auth/dto/jwt-payload.dto';
import { CryptoService } from '../services/crypto.service';
import { JwtHandlerService } from '../services/jwt.service';
import { PasswordService } from '../services/password.service';

describe('CryptoService', () => {
  let service: CryptoService;

  const hashMock = vi.fn();
  const compareMock = vi.fn();
  const signMock = vi.fn();
  const verifyMock = vi.fn();

  const passwordServiceMock = {
    hash: hashMock,
    compare: compareMock,
  } as unknown as PasswordService;

  const jwtServiceMock = {
    sign: signMock,
    verify: verifyMock,
  } as unknown as JwtHandlerService;

  beforeEach(() => {
    vi.clearAllMocks();
    service = new CryptoService(passwordServiceMock, jwtServiceMock);
  });

  it('deve delegar hashPassword para passwordService.hash', async () => {
    const password = 'MinhaSenha@123';
    const hashedPassword = '$2b$10$hashfake';

    hashMock.mockResolvedValue(hashedPassword);

    const result = await service.hashPassword(password);

    expect(hashMock).toHaveBeenCalledTimes(1);
    expect(hashMock).toHaveBeenCalledWith(password);
    expect(result).toBe(hashedPassword);
  });

  it('deve delegar comparePassword para passwordService.compare', async () => {
    const password = 'MinhaSenha@123';
    const hash = '$2b$10$hashfake';

    compareMock.mockResolvedValue(true);

    const result = await service.comparePassword(password, hash);

    expect(compareMock).toHaveBeenCalledTimes(1);
    expect(compareMock).toHaveBeenCalledWith(password, hash);
    expect(result).toBe(true);
  });

  it('deve delegar signJwt para jwtService.sign com payload e options', () => {
    const payload = { sub: 1, email: 'user@email.com' } as JwtPayload;
    const options = { expiresIn: '1h' };
    const token = 'signed-jwt';

    signMock.mockReturnValue(token);

    const result = service.signJwt(payload, options);

    expect(signMock).toHaveBeenCalledTimes(1);
    expect(signMock).toHaveBeenCalledWith(payload, options);
    expect(result).toBe(token);
  });

  it('deve delegar signJwt para jwtService.sign sem options', () => {
    const payload = { sub: 2, email: 'user2@email.com' } as JwtPayload;
    const token = 'signed-jwt-no-options';

    signMock.mockReturnValue(token);

    const result = service.signJwt(payload);

    expect(signMock).toHaveBeenCalledTimes(1);
    expect(signMock).toHaveBeenCalledWith(payload, undefined);
    expect(result).toBe(token);
  });

  it('deve delegar verifyJwt para jwtService.verify', () => {
    const token = 'valid-token';
    const decodedPayload = { sub: 1, email: 'user@email.com' } as JwtPayload;

    verifyMock.mockReturnValue(decodedPayload);

    const result = service.verifyJwt(token);

    expect(verifyMock).toHaveBeenCalledTimes(1);
    expect(verifyMock).toHaveBeenCalledWith(token);
    expect(result).toEqual(decodedPayload);
  });
});
