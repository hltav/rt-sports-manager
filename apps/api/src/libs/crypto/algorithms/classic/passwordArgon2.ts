import * as argon2 from 'argon2';
import { IPasswordCrypto } from '../../interfaces/crypto.interface';

const PEPPER = process.env.PASSWORD_PEPPER;

if (!PEPPER) {
  throw new Error(
    'PASSWORD_PEPPER não está definido nas variáveis de ambiente',
  );
}

export class PasswordArgon2 implements IPasswordCrypto {
  async hash(password: string): Promise<string> {
    return argon2.hash(password + PEPPER, {
      type: argon2.argon2id,
      memoryCost: 65536, // 64 MB
      timeCost: 3, // 3 iterações
      parallelism: 1,
    });
  }

  async compare(password: string, hash: string): Promise<boolean> {
    return argon2.verify(hash, password + PEPPER);
  }
}
