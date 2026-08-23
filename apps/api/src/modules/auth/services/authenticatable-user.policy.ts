import { UnauthorizedException } from '@nestjs/common';

export type AuthenticatableUserState = {
  isActive: boolean;
};

export function assertUserCanAuthenticate<T extends AuthenticatableUserState>(
  user: T | null | undefined,
  message = 'User not found',
): asserts user is T {
  if (!user || !user.isActive) {
    throw new UnauthorizedException(message);
  }
}
