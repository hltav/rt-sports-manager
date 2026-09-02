import { Injectable, UnauthorizedException } from '@nestjs/common';
import { CryptoService } from '../../../libs/crypto/services/crypto.service';
import { UsersService } from '../../users/users.service';
import { GetUserDTO } from '../../../libs/common/dto/user';
import { JwtPayload } from '../dto/jwt-payload.dto';
import { EncryptionService } from '../../../libs/EncryptedData/services/encryptedData.service';
import { AuthContext } from '../../../modules/users/proxies/serviceProxies/users-finders.proxy.service';
import { Role } from 'src/generated/prisma/client';
import { assertUserCanAuthenticate } from './authenticatable-user.policy';

@Injectable()
export class SignInVerifyService {
  constructor(
    private readonly usersService: UsersService,
    private readonly crypto: CryptoService,
    private readonly encryptionService: EncryptionService,
  ) {}

  async execute(token: string): Promise<GetUserDTO> {
    if (!token) {
      throw new UnauthorizedException('Token is required');
    }

    let payload: JwtPayload;
    try {
      payload = this.crypto.verifyJwt(token);
    } catch (error) {
      const errorMessage =
        error instanceof Error ? error.message : 'Unknown error';
      throw new UnauthorizedException('Invalid or expired token', errorMessage);
    }

    const currentAuthUser =
      await this.usersService.findAuthAccessUserByIdSystem(payload.sub);

    assertUserCanAuthenticate(currentAuthUser);

    const authenticatedCaller: AuthContext = {
      id: currentAuthUser.id,
      role: Role.SUPER_ADMIN,
    };

    const user = await this.usersService.findUserById(
      currentAuthUser.id,
      authenticatedCaller,
    );

    if (!user) {
      throw new UnauthorizedException('User not found');
    }

    // Nota: as chamadas this.encryptionService.encrypt() que existiam aqui
    // não faziam nada (resultado ignorado) — foram removidas
    const decryptedUser = {
      ...user,
      email: this.encryptionService.decrypt(user.email || ''),
      firstname: this.encryptionService.decrypt(user.firstname || ''),
      lastname: this.encryptionService.decrypt(user.lastname || ''),
      nickname: this.encryptionService.decrypt(user.nickname || ''),
      clientData: user.clientData || null,
    };

    return {
      id: decryptedUser.id ?? 0,
      firstname: decryptedUser.firstname ?? '',
      lastname: decryptedUser.lastname ?? '',
      nickname: decryptedUser.nickname ?? '',
      email: decryptedUser.email ?? '',
      role: decryptedUser.role,
      clientData: decryptedUser.clientData,
    };
  }
}
