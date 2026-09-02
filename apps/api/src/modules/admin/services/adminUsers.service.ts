import { Injectable, ForbiddenException } from '@nestjs/common';
import { Role } from 'src/generated/prisma/client';
import { UsersService } from './../../../modules/users/users.service';
import { AuthContext } from './../../../modules/users/proxies/serviceProxies/users-finders.proxy.service';
import { UpdateUserDTO, GetUserDTO } from './../../../libs';

@Injectable()
export class AdminUsersService {
  constructor(private readonly usersService: UsersService) {}

  async suspendUser(userId: number, currentUser: AuthContext) {
    if (
      currentUser.role !== Role.ADMIN &&
      currentUser.role !== Role.SUPER_ADMIN
    ) {
      throw new ForbiddenException(
        'Você não tem permissão para suspender usuários',
      );
    }

    return this.usersService.updateActiveState(userId, false, currentUser);
  }

  async changeRole(userId: number, role: Role, currentUser: AuthContext) {
    if (
      currentUser.role !== Role.ADMIN &&
      currentUser.role !== Role.SUPER_ADMIN
    ) {
      throw new ForbiddenException('Você não tem permissão para alterar roles');
    }

    return this.usersService.updateRole(userId, role, currentUser);
  }

  async findAllUsers(currentUser: AuthContext) {
    this.ensureAdmin(currentUser);
    return this.usersService.findAllUsers(currentUser);
  }

  async findUserByEmail(email: string, currentUser: AuthContext) {
    this.ensureAdmin(currentUser);
    return this.usersService.findOneByEmail(email, currentUser);
  }

  async update(
    id: number,
    updateUser: Partial<UpdateUserDTO>,
    currentUser: AuthContext,
  ): Promise<GetUserDTO> {
    return this.usersService.update(id, updateUser, currentUser);
  }

  async deleteUser(userId: number, currentUser: AuthContext) {
    this.ensureAdmin(currentUser);
    return this.usersService.delete(userId, currentUser);
  }

  private ensureAdmin(currentUser: AuthContext) {
    if (
      currentUser.role !== Role.ADMIN &&
      currentUser.role !== Role.SUPER_ADMIN
    ) {
      throw new ForbiddenException('Acesso restrito a administradores');
    }
  }
}
