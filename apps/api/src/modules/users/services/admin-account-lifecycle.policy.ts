import { ForbiddenException } from '@nestjs/common';
import { Role } from 'src/generated/prisma/client';

export type AdminLifecycleAction = 'activeState' | 'delete' | 'role';

export type AdminLifecycleActor = {
  id: number;
  role: Role;
};

export type AdminLifecycleTarget = {
  id: number;
  role: Role;
  isSystemOwner: boolean;
};

export function assertCanMutateAdministrativeLifecycle(
  targetUser: AdminLifecycleTarget,
  currentUser: AdminLifecycleActor,
  action: AdminLifecycleAction,
) {
  if (
    currentUser.role !== Role.ADMIN &&
    currentUser.role !== Role.SUPER_ADMIN
  ) {
    throw new ForbiddenException('Acesso restrito a administradores');
  }

  if (targetUser.isSystemOwner) {
    throw new ForbiddenException('Conta proprietária protegida');
  }

  if (
    currentUser.id === targetUser.id &&
    (action === 'role' || action === 'activeState')
  ) {
    throw new ForbiddenException(
      'Não é permitido alterar a própria role ou estado ativo',
    );
  }

  if (currentUser.role === Role.ADMIN && targetUser.role !== Role.USER) {
    throw new ForbiddenException('ADMIN não pode alterar este usuário');
  }
}
