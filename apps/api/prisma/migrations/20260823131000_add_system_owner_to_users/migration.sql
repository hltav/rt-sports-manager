ALTER TABLE "users"
ADD COLUMN "isSystemOwner" BOOLEAN NOT NULL DEFAULT false;

ALTER TABLE "users"
ADD CONSTRAINT "users_system_owner_super_admin_active_chk"
CHECK (
  "isSystemOwner" = false
  OR ("role" = 'SUPER_ADMIN' AND "isActive" = true)
);
