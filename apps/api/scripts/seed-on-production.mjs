// No deploy de produção da Vercel, recria os dados de demonstração para o
// visitante sempre encontrar chamados com datas recentes. Fora dela, não faz nada.
import { execFileSync } from 'node:child_process';
import { createRequire } from 'node:module';

if (process.env.VERCEL_ENV === 'production') {
  // Roda o seed pelo próprio Node, sem procurar executáveis no PATH.
  const tsx = createRequire(import.meta.url).resolve('tsx/cli');
  execFileSync(process.execPath, [tsx, 'prisma/seed.ts'], { stdio: 'inherit' });
} else {
  console.log('Seed pulado: só roda no deploy de produção da Vercel.');
}
