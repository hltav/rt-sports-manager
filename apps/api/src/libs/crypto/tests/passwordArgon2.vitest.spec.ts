import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

vi.mock('argon2', () => ({
  default: {
    hash: vi.fn(),
    verify: vi.fn(),
  },
  hash: vi.fn(),
  verify: vi.fn(),
  argon2id: 2,
}));

describe('PasswordArgon2', () => {
  const originalPepper = process.env.PASSWORD_PEPPER;

  beforeEach(() => {
    vi.resetModules();
  });

  afterEach(() => {
    if (originalPepper === undefined) {
      delete process.env.PASSWORD_PEPPER;
    } else {
      process.env.PASSWORD_PEPPER = originalPepper;
    }

    vi.clearAllMocks();
    vi.resetModules();
  });

  it('deve lançar erro quando PASSWORD_PEPPER não estiver definido', async () => {
    delete process.env.PASSWORD_PEPPER;

    await expect(
      import('./../../../libs/crypto/algorithms/classic/passwordArgon2'),
    ).rejects.toThrow(
      'PASSWORD_PEPPER não está definido nas variáveis de ambiente',
    );
  });

  it('deve fazer hash com password + pepper', async () => {
    process.env.PASSWORD_PEPPER = 'meu-pepper';

    const argon2 = await import('argon2');
    vi.mocked(argon2.hash).mockResolvedValue('hashed-value');

    const { PasswordArgon2 } =
      await import('./../../../libs/crypto/algorithms/classic/passwordArgon2');
    const service = new PasswordArgon2();

    const result = await service.hash('123456');

    expect(argon2.hash).toHaveBeenCalledWith('123456meu-pepper', {
      type: argon2.argon2id,
      memoryCost: 65536,
      timeCost: 3,
      parallelism: 1,
    });
    expect(result).toBe('hashed-value');
  });

  it('deve comparar usando hash e password + pepper', async () => {
    process.env.PASSWORD_PEPPER = 'meu-pepper';

    const argon2 = await import('argon2');
    vi.mocked(argon2.verify).mockResolvedValue(true);

    const { PasswordArgon2 } =
      await import('./../../../libs/crypto/algorithms/classic/passwordArgon2');
    const service = new PasswordArgon2();

    const result = await service.compare('123456', 'hash-salvo');

    expect(argon2.verify).toHaveBeenCalledWith(
      'hash-salvo',
      '123456meu-pepper',
    );
    expect(result).toBe(true);
  });
});
