import type { JwtService as NestJwtService } from '@nestjs/jwt';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { JwtPayload } from '../../../modules/auth/dto/jwt-payload.dto';
import { JwtClassic } from '../algorithms/classic/jwtClassic';
import { JwtHandlerService } from '../services/jwt.service';

const signMock = vi.fn();
const verifyMock = vi.fn();

vi.mock('../algorithms/classic/jwtClassic', () => {
  return {
    JwtClassic: vi.fn(
      class {
        sign = signMock;
        verify = verifyMock;

        constructor(public nestJwtService: NestJwtService) {}
      },
    ),
  };
});

describe('JwtHandlerService', () => {
  let service: JwtHandlerService;

  const nestJwtServiceMock = {} as NestJwtService;
  const JwtClassicMock = JwtClassic as unknown as ReturnType<typeof vi.fn>;

  beforeEach(() => {
    vi.clearAllMocks();
    service = new JwtHandlerService(nestJwtServiceMock);
  });

  it('deve instanciar JwtClassic no construtor com o NestJwtService', () => {
    expect(JwtClassicMock).toHaveBeenCalledTimes(1);
    expect(JwtClassicMock).toHaveBeenCalledWith(nestJwtServiceMock);
  });

  it('deve delegar sign para a strategy com payload e options', () => {
    const payload = { sub: 1, email: 'teste@email.com' } as JwtPayload;
    const options = { expiresIn: '1h' };
    const token = 'jwt-token';

    signMock.mockReturnValue(token);

    const result = service.sign(payload, options);

    expect(signMock).toHaveBeenCalledTimes(1);
    expect(signMock).toHaveBeenCalledWith(payload, options);
    expect(result).toBe(token);
  });

  it('deve delegar sign para a strategy sem options', () => {
    const payload = { sub: 2, email: 'sem-options@email.com' } as JwtPayload;
    const token = 'jwt-sem-options';

    signMock.mockReturnValue(token);

    const result = service.sign(payload);

    expect(signMock).toHaveBeenCalledTimes(1);
    expect(signMock).toHaveBeenCalledWith(payload, undefined);
    expect(result).toBe(token);
  });

  it('deve delegar verify para a strategy', () => {
    const token = 'valid-token';
    const decodedPayload = { sub: 1, email: 'teste@email.com' } as JwtPayload;

    verifyMock.mockReturnValue(decodedPayload);

    const result = service.verify(token);

    expect(verifyMock).toHaveBeenCalledTimes(1);
    expect(verifyMock).toHaveBeenCalledWith(token);
    expect(result).toEqual(decodedPayload);
  });
});
