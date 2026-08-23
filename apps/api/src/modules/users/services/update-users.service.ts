import {
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { Role } from '@prisma/client';
import { GetUserDTO, UpdateUserDTO } from './../../../libs';
import { PasswordService } from './../../../libs/crypto/services/password.service';
import { PrismaService } from './../../../libs/database';

@Injectable()
export class UserUpdateService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly passwordService: PasswordService,
  ) {}

  async update(
    id: number,
    updateUser: Partial<UpdateUserDTO>,
    currentUser: { id: number; role: Role },
  ): Promise<GetUserDTO> {
    const targetUser = await this.prisma.user.findUnique({
      where: { id: Number(id) },
    });

    if (!targetUser) throw new NotFoundException('User not found!');

    if (currentUser.role !== Role.SUPER_ADMIN) {
      if (currentUser.role === Role.USER && currentUser.id !== id)
        throw new ForbiddenException('Você não pode alterar outro usuário');

      if (currentUser.role === Role.ADMIN && targetUser.role !== Role.USER)
        throw new ForbiddenException('ADMIN não pode alterar este usuário');
    }

    const dataToUpdate: Partial<UpdateUserDTO> = {};

    if (updateUser.firstname !== undefined)
      dataToUpdate.firstname = updateUser.firstname;
    if (updateUser.lastname !== undefined)
      dataToUpdate.lastname = updateUser.lastname;
    if (updateUser.nickname !== undefined)
      dataToUpdate.nickname = updateUser.nickname;

    if (updateUser.password) {
      dataToUpdate.password = await this.passwordService.hash(
        updateUser.password,
      );
    }

    return this.prisma.user.update({
      where: { id: Number(id) },
      data: dataToUpdate,
      select: {
        id: true,
        firstname: true,
        lastname: true,
        nickname: true,
        email: true,
      },
    });
  }

  async updateRefreshToken(
    id: number,
    refreshToken: string | null,
  ): Promise<void> {
    await this.ensureUserExists(id);

    await this.prisma.user.update({
      where: { id: Number(id) },
      data: { refreshToken },
    });
  }

  async updateActiveState(
    id: number,
    isActive: boolean,
    currentUser: { id: number; role: Role },
  ): Promise<GetUserDTO> {
    await this.ensureAdminCanManageUser(id, currentUser);

    return this.prisma.user.update({
      where: { id: Number(id) },
      data: { isActive },
      select: {
        id: true,
        firstname: true,
        lastname: true,
        nickname: true,
        email: true,
      },
    });
  }

  async updateRole(
    id: number,
    role: Role,
    currentUser: { id: number; role: Role },
  ): Promise<GetUserDTO> {
    await this.ensureAdminCanManageUser(id, currentUser);

    return this.prisma.user.update({
      where: { id: Number(id) },
      data: { role },
      select: {
        id: true,
        firstname: true,
        lastname: true,
        nickname: true,
        email: true,
      },
    });
  }

  private async ensureUserExists(id: number) {
    const user = await this.prisma.user.findUnique({
      where: { id: Number(id) },
    });

    if (!user) throw new NotFoundException('User not found!');

    return user;
  }

  private async ensureAdminCanManageUser(
    id: number,
    currentUser: { id: number; role: Role },
  ) {
    const targetUser = await this.ensureUserExists(id);

    if (
      currentUser.role !== Role.ADMIN &&
      currentUser.role !== Role.SUPER_ADMIN
    )
      throw new ForbiddenException('Acesso restrito a administradores');

    if (currentUser.role === Role.ADMIN && targetUser.role !== Role.USER)
      throw new ForbiddenException('ADMIN não pode alterar este usuário');

    return targetUser;
  }
}
