import { Injectable } from '@nestjs/common';
import { GetUserDTO, UpdateUserDTO, User } from './../../libs';
import { UserWithClientData } from './../../libs';
import {
  UserDeleteService,
  UserFindService,
  UserUpdateService,
} from './services';
import { AuthContext } from './proxies/serviceProxies';
import type {
  AuthAccessUserRecord,
  AuthRefreshUserRecord,
  AuthSignInUserRecord,
} from './services/find-users.service';

@Injectable()
export class UsersService {
  constructor(
    private readonly userFindService: UserFindService,
    private readonly userUpdateService: UserUpdateService,
    private readonly userDeleteService: UserDeleteService,
  ) {}

  async findAllUsers(currentUser: AuthContext): Promise<Partial<GetUserDTO>[]> {
    return this.userFindService.findAllUsers(currentUser);
  }

  async findUserById(
    id: number,
    currentUser: AuthContext,
  ): Promise<Partial<GetUserDTO> | null> {
    return this.userFindService.findUserById(id, currentUser);
  }

  async findAuthAccessUserByIdSystem(
    id: number,
  ): Promise<AuthAccessUserRecord | null> {
    return this.userFindService.findAuthAccessUserByIdSystem(id);
  }

  async findAuthRefreshUserByIdSystem(
    id: number,
  ): Promise<AuthRefreshUserRecord | null> {
    return this.userFindService.findAuthRefreshUserByIdSystem(id);
  }

  async findOneByEmail(
    email: string,
    currentUser: AuthContext,
  ): Promise<UserWithClientData | null> {
    return this.userFindService.findOneByEmail(email, currentUser);
  }

  async findOneByEmailSystem(
    email: string,
  ): Promise<AuthSignInUserRecord | null> {
    return this.userFindService.findOneByEmailSystem(email);
  }

  async update(
    id: number,
    updateUser: Partial<UpdateUserDTO>,
    currentUser: AuthContext,
  ): Promise<GetUserDTO> {
    return this.userUpdateService.update(id, updateUser, currentUser);
  }

  async updateRefreshToken(
    id: number,
    refreshToken: string | null,
  ): Promise<void> {
    return this.userUpdateService.updateRefreshToken(id, refreshToken);
  }

  async updateActiveState(
    id: number,
    isActive: boolean,
    currentUser: AuthContext,
  ): Promise<GetUserDTO> {
    return this.userUpdateService.updateActiveState(id, isActive, currentUser);
  }

  async updateRole(
    id: number,
    role: AuthContext['role'],
    currentUser: AuthContext,
  ): Promise<GetUserDTO> {
    return this.userUpdateService.updateRole(id, role, currentUser);
  }

  async delete(id: number, currentUser: AuthContext): Promise<User> {
    return this.userDeleteService.delete(id, currentUser);
  }
}
