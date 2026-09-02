import { z } from 'zod';
import { Role } from 'src/generated/prisma/client';
import { SafeInfer } from './../../../types/zod';

export const ChangeUserRoleSchema = z
  .object({
    role: z.nativeEnum(Role),
  })
  .strict();

export type ChangeUserRoleDto = SafeInfer<typeof ChangeUserRoleSchema>;
