# RTS-71 RBAC security baseline

RTS-71 freezes the current authorization contract before RTS-72, RTS-73 and
RTS-74. This document is descriptive only: it records current behavior,
known vulnerabilities and the intended protected-owner contract without
changing production code.

Corrective issue mapping:

- RTS-72: registration, public/user DTOs, common update and self-promotion.
- RTS-73: `RolesGuard`, controller/method metadata and OR semantics.
- RTS-74: `isSystemOwner` and protected-owner enforcement.

## Roles

The current Prisma enum defines exactly these public roles:

| Role          | Current hierarchy level | Current meaning observed in code                   |
| ------------- | ----------------------: | -------------------------------------------------- |
| `USER`        |                       1 | Regular user.                                      |
| `TEST_USER`   |                       1 | Regular/test user, same hierarchy level as `USER`. |
| `SUPPORT`     |                       2 | Support/monitoring role.                           |
| `ADMIN`       |                       3 | Administrative role.                               |
| `SUPER_ADMIN` |                       4 | Highest current role.                              |

`SUPER_ADMIN` remains the highest role. No public `ROOT` role should be
introduced.

## Authorization components inventory

| Component              | File                                                              | Current responsibility                                                      |
| ---------------------- | ----------------------------------------------------------------- | --------------------------------------------------------------------------- | --- | ------ |
| `Role` enum            | `apps/api/prisma/schema.prisma`                                   | Defines `USER`, `TEST_USER`, `SUPPORT`, `ADMIN`, `SUPER_ADMIN`.             |
| `roleHierarchy`        | `apps/api/src/libs/utils/roleHierarchy.ts`                        | Assigns hierarchy levels used by `RolesGuard`.                              |
| `@Roles`               | `apps/api/src/libs/common/decorator/roles.decorator.ts`           | Stores `roles` metadata.                                                    |
| `RolesGuard`           | `apps/api/src/libs/common/guards/roles.guard.ts`                  | Reads handler metadata only and authorizes by hierarchy threshold.          |
| `JwtAuthGuard`         | `apps/api/src/libs/common/guards/jwt-auth.guard.ts`               | Enforces JWT except public routes and defaults missing user role to `USER`. |
| `JwtStrategy`          | `apps/api/src/modules/auth/strategy/jwt.strategy.ts`              | Extracts JWT from bearer token or `access_token` cookie and loads user.     |
| `JwtPayloadSchema`     | `apps/api/src/modules/auth/dto/jwt-payload.dto.ts`                | Requires JWT `role`.                                                        |
| `CreateUserSchema`     | `apps/api/src/libs/common/dto/user/createUser.dto.ts`             | Accepts optional `role` on public registration DTO.                         |
| `UpdateUserSchema`     | `apps/api/src/libs/common/dto/user/updateUser.dto.ts`             | Accepts optional `role`, `isActive` and `refreshToken`.                     |
| `AuthController`       | `apps/api/src/modules/auth/auth.controller.ts`                    | Public register/login/recovery/refresh plus guarded validate/logout.        |
| `RegisterUserService`  | `apps/api/src/modules/auth/services/registerUser.service.ts`      | Persists `createUser.role                                                   |     | USER`. |
| `SignInService`        | `apps/api/src/modules/auth/services/signIn.service.ts`            | Updates caller refresh token through the common user update path.           |
| `UsersController`      | `apps/api/src/modules/users/users.controller.ts`                  | User CRUD endpoints with method-level `@Roles`.                             |
| `UserFindService`      | `apps/api/src/modules/users/services/find-users.service.ts`       | Contextual read filtering for users/admins/super admins.                    |
| `UserUpdateService`    | `apps/api/src/modules/users/services/update-users.service.ts`     | Contextual update authorization; currently passes all DTO fields through.   |
| `UserDeleteService`    | `apps/api/src/modules/users/services/delete-users.service.ts`     | Contextual delete authorization and last `SUPER_ADMIN` delete guard.        |
| `AdminUsersController` | `apps/api/src/modules/admin/controllers/adminUsers.controller.ts` | Admin user management endpoints.                                            |
| `AdminUsersService`    | `apps/api/src/modules/admin/services/adminUsers.service.ts`       | Admin user operations delegated to users service.                           |

## Current RBAC matrix

Role lists should have OR semantics in the corrected contract. Current
behavior is not OR for method metadata: `RolesGuard` computes the highest
hierarchy level among the listed roles and allows any user whose level is
greater than or equal to that threshold. Class/controller metadata is currently
ignored because the guard reads only `context.getHandler()`.

| Actor                   | Target                     | Resource          | Action                            | Expected result                            | Current behavior                                                                                             | Endpoint/component                                               |
| ----------------------- | -------------------------- | ----------------- | --------------------------------- | ------------------------------------------ | ------------------------------------------------------------------------------------------------------------ | ---------------------------------------------------------------- |
| Public                  | Self/new account           | Auth              | Register as `USER` only           | Allowed, role forced to `USER`             | Vulnerable: supplied administrative role is persisted                                                        | `POST /auth/register`, `CreateUserSchema`, `RegisterUserService` |
| Public                  | Self/new account           | Auth              | Register as `ADMIN`/`SUPER_ADMIN` | Forbidden or sanitized                     | Vulnerable: accepted by DTO/service                                                                          | `POST /auth/register`                                            |
| Authenticated `USER`    | Self                       | Users             | Update profile fields             | Allowed for safe profile fields            | Allowed                                                                                                      | `PUT /users/:id`, `UserUpdateService`                            |
| Authenticated `USER`    | Self                       | Users             | Change own `role`                 | Forbidden                                  | Vulnerable: field passes through update data                                                                 | `PUT /users/:id`, `UpdateUserSchema`                             |
| Authenticated `USER`    | Self                       | Users             | Change own `isActive`             | Forbidden                                  | Vulnerable: field passes through update data                                                                 | `PUT /users/:id`, `UpdateUserSchema`                             |
| Authenticated `USER`    | Self                       | Users             | Change own `refreshToken`         | Forbidden except internal auth flow        | Vulnerable via common update DTO/service                                                                     | `PUT /users/:id`, `UpdateUserSchema`                             |
| Authenticated `USER`    | Another user               | Users             | Read/update other user            | Forbidden                                  | Forbidden by service when current id differs                                                                 | `UserFindService`, `UserUpdateService`                           |
| `ADMIN`                 | `USER`                     | Users             | List/read/update/delete           | Allowed within admin policy                | Allowed by service                                                                                           | `UsersController`, `AdminUsersService`                           |
| `ADMIN`                 | `ADMIN`/`SUPER_ADMIN`      | Users             | Read/update/delete                | Forbidden                                  | Read/update/delete denied except method-level hierarchy may reach controller if metadata includes lower role | `UserFindService`, `UserUpdateService`, `UserDeleteService`      |
| `SUPER_ADMIN`           | Any current user           | Users             | Read/update/delete                | Allowed except protected-owner constraints | Allowed; no owner contract exists                                                                            | Users services                                                   |
| `SUPER_ADMIN`           | Last `SUPER_ADMIN`         | Users             | Delete                            | Preserve at least one protected owner      | Only prevents deleting last `SUPER_ADMIN`; no `isSystemOwner` concept                                        | `UserDeleteService`                                              |
| Any actor               | Self                       | Users/Admin users | Change own role or active state   | Forbidden                                  | No explicit self role/status guard exists                                                                    | `UserUpdateService`, `AdminUsersService`                         |
| `SUPPORT`               | Monitoring                 | Admin monitoring  | Read metrics                      | Allowed by OR semantics                    | Controller `@Roles` is ignored by guard; route is JWT-only unless service blocks                             | `GET /admin/monitoring/*`, `RolesGuard`                          |
| Any authenticated actor | Admin finance              | Finance           | Adjust bankroll                   | Only `ADMIN` or `SUPER_ADMIN`              | Vulnerable: controller `@Roles` is ignored and service receives no caller context                            | `POST /admin/finance/bankroll/:id/adjust`, `RolesGuard`          |
| Any authenticated actor | Class-role admin endpoints | Admin             | Access resources                  | Allowed only where explicitly listed       | Vulnerable at guard layer: class/controller `@Roles` is ignored; service checks vary by endpoint             | `RolesGuard`                                                     |

## Actor x target baseline

| Actor         | Target `USER`                                                                            | Target `TEST_USER`                                                    | Target `SUPPORT`            | Target `ADMIN`                | Target `SUPER_ADMIN`                                            | Protected owner                       |
| ------------- | ---------------------------------------------------------------------------------------- | --------------------------------------------------------------------- | --------------------------- | ----------------------------- | --------------------------------------------------------------- | ------------------------------------- |
| Public        | Can create with supplied role today; should only create `USER`                           | Should not select                                                     | Should not select           | Vulnerable today              | Vulnerable today                                                | Not represented                       |
| `USER`        | Can read/update self; can currently change own role/status/token                         | No explicit special case                                              | No explicit special case    | No explicit special case      | No explicit special case                                        | Not represented                       |
| `TEST_USER`   | Same hierarchy level as `USER` in guard; service checks usually only branch on `USER`    | Same level                                                            | No explicit service policy  | No explicit service policy    | No explicit service policy                                      | Not represented                       |
| `SUPPORT`     | Higher than user/test in guard; most user services have no support-specific allow branch | Same as user/test                                                     | No explicit self-protection | No explicit admin-user policy | No explicit policy                                              | Not represented                       |
| `ADMIN`       | Can list/read/update/delete `USER`                                                       | Service policy does not explicitly include `TEST_USER` as common user | Cannot manage               | Cannot manage                 | Cannot manage                                                   | Not represented                       |
| `SUPER_ADMIN` | Can manage                                                                               | Can manage                                                            | Can manage                  | Can manage                    | Can manage unless last-super-admin delete guard blocks deletion | No current `isSystemOwner` protection |

## Administrative endpoint inventory

| Endpoint                                      | Roles metadata                        | Current note                                                                                                               |
| --------------------------------------------- | ------------------------------------- | -------------------------------------------------------------------------------------------------------------------------- |
| `POST /admin/finance/bankroll/:id/adjust`     | Controller `ADMIN`, `SUPER_ADMIN`     | Vulnerable at guard layer: controller metadata is ignored; no service caller check observed.                               |
| `POST /admin/jobs/snapshots/:type`            | Controller `SUPER_ADMIN`              | Vulnerable at guard layer: controller metadata is ignored; no service caller check observed.                               |
| `GET /admin/monitoring/metrics`               | Controller `SUPPORT`, `SUPER_ADMIN`   | Vulnerable at guard layer: controller metadata is ignored; no service caller check observed.                               |
| `GET /admin/monitoring/performance`           | Controller `SUPPORT`, `SUPER_ADMIN`   | Same as above.                                                                                                             |
| `GET /admin/monitoring/database`              | Controller `SUPPORT`, `SUPER_ADMIN`   | Same as above.                                                                                                             |
| `GET /admin/monitoring/cache`                 | Controller `SUPPORT`, `SUPER_ADMIN`   | Same as above.                                                                                                             |
| `GET /admin/monitoring/requests`              | Controller `SUPPORT`, `SUPER_ADMIN`   | Same as above.                                                                                                             |
| `GET /admin/monitoring/errors`                | Controller `SUPPORT`, `SUPER_ADMIN`   | Same as above.                                                                                                             |
| `GET /admin/queues/overview`                  | Controller `SUPER_ADMIN`              | Vulnerable at guard layer: controller metadata is ignored; no service caller check observed.                               |
| `GET /admin/queues/:queue/jobs`               | Controller `SUPER_ADMIN`              | Same as above.                                                                                                             |
| `POST /admin/queues/:queue/jobs/:jobId/retry` | Controller `SUPER_ADMIN`              | Same as above.                                                                                                             |
| `DELETE /admin/queues/:queue/jobs/:jobId`     | Controller `SUPER_ADMIN`              | Same as above.                                                                                                             |
| `POST /admin/queues/:queue/pause`             | Controller `SUPER_ADMIN`              | Same as above.                                                                                                             |
| `POST /admin/queues/:queue/resume`            | Controller `SUPER_ADMIN`              | Same as above.                                                                                                             |
| `GET /admin/users`                            | Controller `ADMIN`                    | Controller metadata ignored by guard; service still enforces admin/super admin.                                            |
| `GET /admin/users/email`                      | Controller `ADMIN`                    | Same as above.                                                                                                             |
| `PUT /admin/users/:id`                        | Method `SUPER_ADMIN`, `ADMIN`, `USER` | Method metadata overrides class intent; current threshold requires `SUPER_ADMIN`, blocking `ADMIN`/`USER` despite listing. |
| `PATCH /admin/users/:id/suspend`              | Controller `ADMIN`                    | Controller metadata ignored by guard; service still checks admin/super admin.                                              |
| `PATCH /admin/users/:id/role`                 | Controller `ADMIN`                    | Same as above.                                                                                                             |
| `DELETE /admin/users/:id`                     | Controller `ADMIN`                    | Same as above.                                                                                                             |
| `POST /admin/results/force-sync`              | Controller `SUPER_ADMIN`, `ADMIN`     | Vulnerable at guard layer: controller metadata is ignored; no service caller check observed.                               |
| `POST /admin/results/forceSyncDirect`         | Controller `SUPER_ADMIN`, `ADMIN`     | Same as above.                                                                                                             |
| `POST /admin/results/force-api-sync`          | Controller `SUPER_ADMIN`, `ADMIN`     | Same as above.                                                                                                             |
| `POST /admin/results/forceSyncApiSports`      | Controller `SUPER_ADMIN`, `ADMIN`     | Same as above.                                                                                                             |

## Protected owner proposed contract

RTS-71 does not implement this contract. RTS-74 should define and enforce it:

- `SUPER_ADMIN` continues to be the highest role.
- Do not create a public `ROOT` role.
- Represent protected ownership provisionally with an internal
  `isSystemOwner` attribute.
- No HTTP endpoint may alter `isSystemOwner`.
- Do not depend on hardcoded email or id values.
- Preserve at least one active protected owner.
- A regular `SUPER_ADMIN` cannot demote, suspend or delete the protected owner.
- Nobody can alter their own role or their own active state.

## Baseline tests

The characterization tests live in
`apps/api/src/modules/auth/test/unit/security-rbac-baseline.vitest.spec.ts`.
They intentionally confirm vulnerable current behavior and label the corrective
RTS expected to invert or replace each assertion.
