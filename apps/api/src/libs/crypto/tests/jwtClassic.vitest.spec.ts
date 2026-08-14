import type { JwtService } from '@nestjs/jwt';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { JwtPayload } from '../../../modules/auth/dto/jwt-payload.dto';
import { JwtClassic } from '../algorithms/classic/jwtClassic';

describe('JwtClassic', () => {
  let service: JwtClassic;

  const signMock = vi.fn();
  const verifyMock = vi.fn();

  const jwtServiceMock = {
    sign: signMock,
    verify: verifyMock,
  } as unknown as JwtService;

  beforeEach(() => {
    vi.clearAllMocks();
    service = new JwtClassic(jwtServiceMock);
  });

  it('deve assinar token sem expiresIn', () => {
    const payload = { sub: 1, email: 'user@email.com' } as JwtPayload;
    const token = 'signed-token';

    signMock.mockReturnValue(token);

    const result = service.sign(payload);

    expect(signMock).toHaveBeenCalledTimes(1);
    expect(signMock).toHaveBeenCalledWith(payload, { expiresIn: undefined });
    expect(result).toBe(token);
  });

  it('deve assinar token com expiresIn numérico', () => {
    const payload = { sub: 1, email: 'user@email.com' } as JwtPayload;
    const token = 'signed-token';

    signMock.mockReturnValue(token);

    const result = service.sign(payload, { expiresIn: 120 });

    expect(signMock).toHaveBeenCalledTimes(1);
    expect(signMock).toHaveBeenCalledWith(payload, { expiresIn: 120 });
    expect(result).toBe(token);
  });

  it('deve converter expiresIn em segundos', () => {
    const payload = { sub: 1, email: 'user@email.com' } as JwtPayload;
    const token = 'signed-token';

    signMock.mockReturnValue(token);

    const result = service.sign(payload, { expiresIn: '30s' });

    expect(signMock).toHaveBeenCalledWith(payload, { expiresIn: 30 });
    expect(result).toBe(token);
  });

  it('deve converter expiresIn em minutos', () => {
    const payload = { sub: 1, email: 'user@email.com' } as JwtPayload;
    const token = 'signed-token';

    signMock.mockReturnValue(token);

    const result = service.sign(payload, { expiresIn: '5m' });

    expect(signMock).toHaveBeenCalledWith(payload, { expiresIn: 300 });
    expect(result).toBe(token);
  });

  it('deve converter expiresIn em horas', () => {
    const payload = { sub: 1, email: 'user@email.com' } as JwtPayload;
    const token = 'signed-token';

    signMock.mockReturnValue(token);

    const result = service.sign(payload, { expiresIn: '2h' });

    expect(signMock).toHaveBeenCalledWith(payload, { expiresIn: 7200 });
    expect(result).toBe(token);
  });

  it('deve converter expiresIn em dias', () => {
    const payload = { sub: 1, email: 'user@email.com' } as JwtPayload;
    const token = 'signed-token';

    signMock.mockReturnValue(token);

    const result = service.sign(payload, { expiresIn: '3d' });

    expect(signMock).toHaveBeenCalledWith(payload, { expiresIn: 259200 });
    expect(result).toBe(token);
  });

  it('deve lançar erro para formato inválido de duração', () => {
    const payload = { sub: 1, email: 'user@email.com' } as JwtPayload;

    expect(() => {
      service.sign(payload, { expiresIn: 'abc' });
    }).toThrow('Invalid duration format: abc');

    expect(signMock).not.toHaveBeenCalled();
  });

  it('deve delegar verify para jwtService.verify', () => {
    const token = 'valid-token';
    const decodedPayload = { sub: 1, email: 'user@email.com' } as JwtPayload;

    verifyMock.mockReturnValue(decodedPayload);

    const result = service.verify(token);

    expect(verifyMock).toHaveBeenCalledTimes(1);
    expect(verifyMock).toHaveBeenCalledWith(token);
    expect(result).toEqual(decodedPayload);
  });
});
