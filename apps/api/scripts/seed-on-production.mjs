// No deploy de produção da Vercel, recria os dados de demonstração para o
// visitante sempre encontrar chamados com datas recentes. Fora dela, não faz nada.
import { execSync } from 'node:child_process';

if (process.env.VERCEL_ENV === 'production') {
  execSync('npx prisma db seed', { stdio: 'inherit' });
} else {
  console.log('Seed pulado: só roda no deploy de produção da Vercel.');
}
