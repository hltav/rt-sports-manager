import 'dotenv/config';
import { defineConfig } from 'prisma/config';

const prismaClientGenerationUrl =
  'postgresql://postgres:postgres@localhost:5432/rt_sports_build';

export default defineConfig({
  schema: 'prisma/schema.prisma',
  migrations: {
    path: 'prisma/migrations',
  },
  datasource: {
    url: process.env.DATABASE_URL ?? prismaClientGenerationUrl,
  },
});
