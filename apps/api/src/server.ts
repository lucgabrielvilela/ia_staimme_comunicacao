import { createApp } from './app.js';
import { loadEnv } from './env.js';
import { createPrismaClient } from './lib/prisma.js';
import { createTokenService } from './modules/auth/token.js';
import { createPrismaDisciplineRepository } from './modules/disciplines/repository.js';
import { createPrismaUserRepository } from './modules/users/repository.js';

const env = loadEnv();
const prisma = createPrismaClient(env.DATABASE_URL);

const app = createApp({
  users: createPrismaUserRepository(prisma),
  disciplines: createPrismaDisciplineRepository(prisma),
  tokens: createTokenService(env.AUTH_SECRET),
});

app.listen(env.PORT, () => {
  console.log(`StAimme API rodando em http://localhost:${env.PORT}`);
});
