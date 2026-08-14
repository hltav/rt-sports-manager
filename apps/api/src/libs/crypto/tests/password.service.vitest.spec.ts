import { beforeEach, describe, expect, it } from 'vitest';
import { PasswordService } from '../services/password.service';

describe('PasswordService', () => {
  let service: PasswordService;

  beforeEach(() => {
    service = new PasswordService();
  });

  it('should generate a hash different from the original password', async () => {
    const password = 'MinhaSenha@123';

    const hash = await service.hash(password);

    expect(hash).toBeTypeOf('string');
    expect(hash).not.toBe(password);
    expect(hash.length).toBeGreaterThan(0);
  });

  it('should validate the correct password', async () => {
    const password = 'MinhaSenha@123';
    const hash = await service.hash(password);

    const result = await service.compare(password, hash);

    expect(result).toBe(true);
  });

  it('should reject an incorrect password', async () => {
    const password = 'MinhaSenha@123';
    const wrongPassword = 'SenhaErrada@456';
    const hash = await service.hash(password);

    const result = await service.compare(wrongPassword, hash);

    expect(result).toBe(false);
  });

  it('should generate different hashes for the same password', async () => {
    const password = 'MinhaSenha@123';

    const hash1 = await service.hash(password);
    const hash2 = await service.hash(password);

    expect(hash1).not.toBe(hash2);
  });

  it('should validate both hashes generated from the same password', async () => {
    const password = 'MinhaSenha@123';

    const hash1 = await service.hash(password);
    const hash2 = await service.hash(password);

    await expect(service.compare(password, hash1)).resolves.toBe(true);
    await expect(service.compare(password, hash2)).resolves.toBe(true);
  });

  it('should return false when comparing empty password with a valid hash', async () => {
    const password = 'MinhaSenha@123';
    const hash = await service.hash(password);

    const result = await service.compare('', hash);

    expect(result).toBe(false);
  });

  it('should produce an argon2 hash string', async () => {
    const password = 'MinhaSenha@123';

    const hash = await service.hash(password);

    expect(hash).toContain('$argon2');
  });
});
