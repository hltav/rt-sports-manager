import { Injectable } from '@nestjs/common';
import { PassportStrategy } from '@nestjs/passport';
import { Strategy, ExtractJwt } from 'passport-jwt';
import { ConfigService } from '@nestjs/config';
import { UsersService } from '../../users/users.service';
import { JwtPayload } from '../dto/jwt-payload.dto';
import { FastifyRequest } from 'fastify';
import { assertUserCanAuthenticate } from '../services/authenticatable-user.policy';

@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy) {
  constructor(
    private usersService: UsersService,
    private configService: ConfigService,
  ) {
    const jwtSecret = configService.get<string>('JWT_SECRET');
    if (!jwtSecret) {
      throw new Error('JWT_SECRET environment variable is missing');
    }

    function cookieExtractor(req: FastifyRequest): string | null {
      return req.cookies?.access_token || null;
    }

    const jwtFromRequest = ExtractJwt.fromExtractors([
      ExtractJwt.fromAuthHeaderAsBearerToken(),
      cookieExtractor,
    ]);

    super({
      jwtFromRequest,
      secretOrKey: jwtSecret,
    });
  }

  async validate(payload: JwtPayload) {
    const user = await this.usersService.findAuthAccessUserByIdSystem(
      payload.sub,
    );

    assertUserCanAuthenticate(user);

    return {
      id: user.id,
      email: user.email,
      nickname: user.nickname,
      sub: payload.sub,
      role: user.role,
    };
  }
}
