import {
  BetLeg,
  Prisma,
  Bets,
  ExternalMatch,
  ExternalMatchDetails,
} from '@prisma/client';

export type BetWithExternalMatch = Bets & {
  legs: Array<BetLeg & { externalMatch?: ExternalMatch | null }>;
  externalMatchDetails?: ExternalMatchDetails | null;
};

export type BetWithExternalMatchDetails = Prisma.BetsGetPayload<{
  include: {
    legs: {
      include: {
        externalMatch: {
          include: {
            externalMatchDetails: true;
          };
        };
      };
    };
  };
}>;
