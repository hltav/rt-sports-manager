import { Role } from '@prisma/client';
import { FastifyRequest } from 'fastify';
import { User } from '../dto';

export interface Request extends FastifyRequest {
  user: User & { role: Role };
}
