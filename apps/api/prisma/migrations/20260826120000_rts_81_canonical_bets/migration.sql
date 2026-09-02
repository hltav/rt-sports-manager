-- RTS-81: canonical betting domain.
-- The database was deliberately reset for this issue, so this migration does
-- not backfill or preserve legacy bet/event rows.

CREATE TYPE "BetStatus" AS ENUM ('OPEN', 'SETTLED', 'CASHED_OUT', 'CANCELLED');
CREATE TYPE "BetResult" AS ENUM ('WON', 'LOST', 'VOID');
CREATE TYPE "BetLegStatus" AS ENUM (
  'OPEN',
  'WON',
  'LOST',
  'VOID',
  'HALF_WON',
  'HALF_LOST'
);

ALTER TYPE "bet_type" RENAME TO "bet_type_old";
CREATE TYPE "bet_type" AS ENUM ('SINGLE', 'MULTIPLE');
ALTER TABLE "bets" ALTER COLUMN "betType" DROP DEFAULT;
ALTER TABLE "bets"
  ALTER COLUMN "betType" TYPE "bet_type"
  USING ("betType"::text::"bet_type");
ALTER TABLE "bets" ALTER COLUMN "betType" SET DEFAULT 'SINGLE';
DROP TYPE "bet_type_old";

DROP INDEX IF EXISTS "bets_userId_result_placedAt_idx";
DROP INDEX IF EXISTS "bets_bankrollId_result_idx";
DROP INDEX IF EXISTS "bets_result_placedAt_idx";
DROP INDEX IF EXISTS "bets_externalMatchId_idx";
DROP INDEX IF EXISTS "bets_apiSportsEventId_idx";
DROP INDEX IF EXISTS "bets_sport_result_idx";
DROP INDEX IF EXISTS "bets_market_result_idx";

ALTER TABLE "bets" DROP CONSTRAINT IF EXISTS "bets_externalMatchId_fkey";

ALTER TABLE "bets"
  DROP COLUMN IF EXISTS "externalMatchId",
  DROP COLUMN IF EXISTS "apiSportsEventId",
  DROP COLUMN IF EXISTS "tsdbEventId",
  DROP COLUMN IF EXISTS "sport",
  DROP COLUMN IF EXISTS "league",
  DROP COLUMN IF EXISTS "eventDescription",
  DROP COLUMN IF EXISTS "eventDate",
  DROP COLUMN IF EXISTS "homeTeam",
  DROP COLUMN IF EXISTS "awayTeam",
  DROP COLUMN IF EXISTS "homeTeamBadge",
  DROP COLUMN IF EXISTS "awayTeamBadge",
  DROP COLUMN IF EXISTS "leagueBadge",
  DROP COLUMN IF EXISTS "leagueBadgeSource",
  DROP COLUMN IF EXISTS "market",
  DROP COLUMN IF EXISTS "marketCategory",
  DROP COLUMN IF EXISTS "marketSub",
  DROP COLUMN IF EXISTS "selection",
  DROP COLUMN IF EXISTS "odd",
  DROP COLUMN IF EXISTS "result";

ALTER TABLE "bets"
  ADD COLUMN "status" "BetStatus" NOT NULL DEFAULT 'OPEN',
  ADD COLUMN "result" "BetResult",
  ADD COLUMN "totalOdds" DECIMAL(12,4) NOT NULL;

CREATE TABLE "bet_legs" (
  "id" SERIAL NOT NULL,
  "betId" INTEGER NOT NULL,
  "externalMatchId" INTEGER,
  "apiSportsEventId" VARCHAR(50),
  "tsdbEventId" VARCHAR(50),
  "sport" VARCHAR(50) NOT NULL,
  "league" VARCHAR(100) NOT NULL,
  "eventDescription" VARCHAR(255) NOT NULL,
  "eventDate" TIMESTAMP(3),
  "homeTeam" VARCHAR(100),
  "awayTeam" VARCHAR(100),
  "homeTeamBadge" VARCHAR(255),
  "awayTeamBadge" VARCHAR(255),
  "leagueBadge" VARCHAR(255),
  "leagueBadgeSource" "LogoSource",
  "market" VARCHAR(100) NOT NULL,
  "marketCategory" VARCHAR(100) NOT NULL,
  "marketSub" VARCHAR(100),
  "selection" VARCHAR(100) NOT NULL,
  "odd" DECIMAL(10,2) NOT NULL,
  "status" "BetLegStatus" NOT NULL DEFAULT 'OPEN',
  "settledAt" TIMESTAMP(3),
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP(3) NOT NULL,

  CONSTRAINT "bet_legs_pkey" PRIMARY KEY ("id")
);

ALTER TABLE "bet_legs"
  ADD CONSTRAINT "bet_legs_betId_fkey"
  FOREIGN KEY ("betId") REFERENCES "bets"("id")
  ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE "bet_legs"
  ADD CONSTRAINT "bet_legs_externalMatchId_fkey"
  FOREIGN KEY ("externalMatchId") REFERENCES "external_matches"("id")
  ON DELETE SET NULL ON UPDATE CASCADE;

CREATE INDEX "bets_userId_status_placedAt_idx" ON "bets"("userId", "status", "placedAt" DESC);
CREATE INDEX "bets_bankrollId_status_idx" ON "bets"("bankrollId", "status");
CREATE INDEX "bets_result_placedAt_idx" ON "bets"("result", "placedAt" DESC);

CREATE INDEX "bet_legs_betId_idx" ON "bet_legs"("betId");
CREATE INDEX "bet_legs_externalMatchId_idx" ON "bet_legs"("externalMatchId");
CREATE INDEX "bet_legs_status_idx" ON "bet_legs"("status");
CREATE INDEX "bet_legs_apiSportsEventId_idx" ON "bet_legs"("apiSportsEventId");
CREATE INDEX "bet_legs_sport_status_idx" ON "bet_legs"("sport", "status");
CREATE INDEX "bet_legs_market_status_idx" ON "bet_legs"("market", "status");
