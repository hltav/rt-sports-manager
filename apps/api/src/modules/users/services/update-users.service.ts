import {
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { Prisma, Role } from 'src/generated/prisma/client';
import { GetUserDTO, UpdateUserDTO } from './../../../libs';
import { PasswordService } from './../../../libs/crypto/services/password.service';
import { PrismaService } from './../../../libs/database';
import { assertCanMutateAdministrativeLifecycle } from './admin-account-lifecycle.policy';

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
      if (
        currentUser.role === Role.USER ||
        currentUser.role === Role.TEST_USER
      ) {
        if (currentUser.id !== id)
          throw new ForbiddenException('Você não pode alterar outro usuário');
      } else if (currentUser.role === Role.ADMIN) {
        if (targetUser.role !== Role.USER)
          throw new ForbiddenException('ADMIN não pode alterar este usuário');
      } else {
        throw new ForbiddenException('Você não pode alterar este usuário');
      }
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
        isSystemOwner: true,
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
    return this.prisma.$transaction(async (tx) => {
      const targetUser = await this.ensureAdminCanManageUser(
        id,
        currentUser,
        'activeState',
        tx,
      );

      return tx.user.update({
        where: { id: targetUser.id },
        data: { isActive, refreshToken: null },
        select: {
          id: true,
          firstname: true,
          lastname: true,
          nickname: true,
          email: true,
          isSystemOwner: true,
        },
      });
    });
  }

  async updateRole(
    id: number,
    role: Role,
    currentUser: { id: number; role: Role },
  ): Promise<GetUserDTO> {
    return this.prisma.$transaction(async (tx) => {
      const targetUser = await this.ensureAdminCanManageUser(
        id,
        currentUser,
        'role',
        tx,
      );

      return tx.user.update({
        where: { id: targetUser.id },
        data: { role, refreshToken: null },
        select: {
          id: true,
          firstname: true,
          lastname: true,
          nickname: true,
          email: true,
          isSystemOwner: true,
        },
      });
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
    action: 'activeState' | 'role',
    tx: Prisma.TransactionClient | PrismaService = this.prisma,
  ) {
    const targetUser = await tx.user.findUnique({
      where: { id: Number(id) },
    });

    if (!targetUser) throw new NotFoundException('User not found!');

    assertCanMutateAdministrativeLifecycle(targetUser, currentUser, action);

    return targetUser;
  }
}
