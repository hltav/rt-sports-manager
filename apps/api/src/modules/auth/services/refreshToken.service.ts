import { Injectable, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { UsersService } from '../../users/users.service';
import { JwtPayload, JwtPayloadSchema } from '../dto/jwt-payload.dto';
import { CryptoService } from '../../../libs/crypto/services/crypto.service';
import type { AuthRefreshUserRecord } from '../../users/services/find-users.service';
import { assertUserCanAuthenticate } from './authenticatable-user.policy';

@Injectable()
export class RefreshTokenService {
  constructor(
    private readonly jwtService: JwtService,
    private readonly usersService: UsersService,
    private readonly crypto: CryptoService,
  ) {}

  async execute(
    refreshToken: string,
  ): Promise<{ accessToken: string; refreshToken: string }> {
    try {
      const payload = this.jwtService.verify<JwtPayload>(refreshToken);

      const user: AuthRefreshUserRecord | null =
        await this.usersService.findAuthRefreshUserByIdSystem(payload.sub);

      assertUserCanAuthenticate(user, 'Invalid refresh token');

      if (!user.refreshToken) {
        throw new UnauthorizedException('Invalid refresh token');
      }

      const isRefreshTokenCurrent = await this.crypto.comparePassword(
        refreshToken,
        user.refreshToken,
      );

      if (!isRefreshTokenCurrent) {
        throw new UnauthorizedException('Invalid refresh token');
      }

      const parsed = JwtPayloadSchema.safeParse({
        sub: user.id,
        email: user.email,
        nickname: user.nickname,
        role: user.role,
      });

      if (!parsed.success) {
        throw new UnauthorizedException('User data inválido');
      }

      const accessToken = this.jwtService.sign(parsed.data, {
        expiresIn: '15m',
      });
      const newRefreshToken = this.jwtService.sign(parsed.data, {
        expiresIn: '7d',
      });

      const hashedRefreshToken =
        await this.crypto.hashPassword(newRefreshToken);

      await this.usersService.updateRefreshToken(user.id, hashedRefreshToken);

      return { accessToken, refreshToken: newRefreshToken };
    } catch {
      throw new UnauthorizedException('Invalid refresh token');
    }
  }
}
