# RTS-74 protected system owner

RTS-74 introduces `User.isSystemOwner` as an internal protected-owner marker.
It is not a public role and does not add `ROOT` or any other role value.

## Contract

- A protected owner must be `SUPER_ADMIN` and active.
- HTTP endpoints must not set, unset, demote, deactivate, suspend or delete a
  protected owner.
- `isSystemOwner` is not accepted by public registration, common profile update
  or administrative role-change DTOs.
- Safe common profile fields may still be updated through the existing profile
  update path.
- A protected owner may administer non-protected accounts according to the
  existing RBAC matrix.
- The owner is never identified by hardcoded e-mail, UUID or numeric id.

## Database constraint

The `users_system_owner_super_admin_active_chk` check constraint enforces:

```sql
isSystemOwner = false
OR (role = 'SUPER_ADMIN' AND isActive = true)
```

This guarantees owner rows cannot be stored unless they are active
`SUPER_ADMIN` accounts. It does not create an owner automatically and it does
not replace the operational requirement to keep production with at least one
active owner.

## Bootstrap

Create the user through the normal secure registration flow first. Then, in a
controlled database operation, promote exactly the reviewed user:

```sql
BEGIN;

UPDATE users
SET role = 'SUPER_ADMIN',
    "isActive" = true,
    "isSystemOwner" = true
WHERE id = $1
  AND "isSystemOwner" = false;

COMMIT;
```

Use a parameterized statement for `$1`; do not place real e-mails, ids,
passwords or tokens in scripts, migrations, seeds or source code.

## Verification

```sql
SELECT id, role, "isActive", "isSystemOwner", "createdAt", "updatedAt"
FROM users
WHERE "isSystemOwner" = true;
```

Production should not remain without at least one row returned by this query.

## Safe rollback

Rollback must be a deliberate operational decision. First designate and verify
another protected owner, then unset the old marker in the same controlled
session:

```sql
BEGIN;

UPDATE users
SET role = 'SUPER_ADMIN',
    "isActive" = true,
    "isSystemOwner" = true
WHERE id = $1;

UPDATE users
SET "isSystemOwner" = false
WHERE id = $2
  AND id <> $1;

COMMIT;
```

There must be no HTTP endpoint for promotion to owner or owner rollback.
