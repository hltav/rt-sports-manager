import { Injectable } from '@nestjs/common';
import { PasswordArgon2 } from '../algorithms/classic/passwordArgon2';

@Injectable()
export class PasswordService {
  private strategy = new PasswordArgon2();

  hash(password: string): Promise<string> {
    return this.strategy.hash(password);
  }

  compare(password: string, hash: string): Promise<boolean> {
    return this.strategy.compare(password, hash);
  }
}
