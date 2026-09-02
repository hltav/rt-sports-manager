// import { Injectable, NotFoundException } from '@nestjs/common';
// import { PrismaService } from './../../../libs/database';
// import { User } from './../../../libs/common/dto/user/user.schema';

// @Injectable()
// export class UserDeleteService {
//   constructor(private readonly prisma: PrismaService) {}

//   async delete(id: number): Promise<User> {
//     const user = await this.prisma.user.findUnique({
//       where: {
//         id: Number(id),
//       },
//     });

//     if (!user) {
//       throw new NotFoundException('User not Found!');
//     }

//     await this.prisma.emailVerification.deleteMany({
//       where: {
//         userId: Number(id),
//       },
//     });

//     await this.prisma.user.delete({
//       where: {
//         id: Number(id),
//       },
//     });

//     return user;
//   }
// }

import {
  Injectable,
  NotFoundException,
  ForbiddenException,
} from '@nestjs/common';
import { PrismaService } from './../../../libs/database';
import { Role } from 'src/generated/prisma/client';
import { User } from './../../../libs/common/dto/user/user.schema';
import { assertCanMutateAdministrativeLifecycle } from './admin-account-lifecycle.policy';

@Injectable()
export class UserDeleteService {
  constructor(private readonly prisma: PrismaService) {}

  async delete(
    id: number,
    currentUser: { id: number; role: Role },
  ): Promise<User> {
    return this.prisma.$transaction(async (tx) => {
      const targetUser = await tx.user.findUnique({
        where: { id: Number(id) },
      });

      if (!targetUser) {
        throw new NotFoundException('User not found!');
      }

      assertCanMutateAdministrativeLifecycle(targetUser, currentUser, 'delete');

      if (targetUser.role === Role.SUPER_ADMIN) {
        const superAdminCount = await tx.user.count({
          where: { role: Role.SUPER_ADMIN },
        });

        if (superAdminCount <= 1) {
          throw new ForbiddenException(
            'Não é permitido remover o último SUPER_ADMIN',
          );
        }
      }

      await tx.emailVerification.deleteMany({
        where: { userId: id },
      });

      await tx.user.delete({
        where: { id },
      });

      return targetUser;
    });
  }
}
