import { Role } from 'src/generated/prisma/client';
import { FastifyRequest } from 'fastify';
import '@fastify/multipart';
import { User } from '../dto';

export interface Request extends FastifyRequest {
  user: User & { role: Role };
}
