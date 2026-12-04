import { classGroupCode } from '@staimme/shared';
import { createPrismaClient } from '../src/lib/prisma.js';
import { seedConversations } from './seed-conversations.js';
import { DISCIPLINES, SECRETARY_USERS, STUDENTS, TEACHERS } from './seed-data.js';

const DOMAIN = 'garanhuns.ifpe.edu.br';

function emailFrom(name: string): string {
  return (
    name
      .replace(/^(Prof\.|Profa\.)\s*/, '')
      .replace(/\s*\(.*\)$/, '')
      .normalize('NFD')
      .replace(/[̀-ͯ]/g, '')
      .toLowerCase()
      .split(' ')
      .filter(Boolean)
      .join('.') + `@${DOMAIN}`
  );
}

const url = process.env.DATABASE_URL;
if (!url) throw new Error('DATABASE_URL não definida');
const prisma = createPrismaClient(url);

async function main() {
  const teacherIds = new Map<string, string>();
  for (const t of TEACHERS) {
    const email = emailFrom(t.name);
    const user = await prisma.user.upsert({
      where: { email },
      update: { name: t.name, isDemo: true },
      create: { name: t.name, email, role: 'teacher', isDemo: true },
    });
    teacherIds.set(t.key, user.id);
  }

  for (const d of DISCIPLINES) {
    const classGroup = classGroupCode(d.course, d.period);
    const teacherId = teacherIds.get(d.teacher)!;
    await prisma.discipline.upsert({
      where: { name_classGroup: { name: d.name, classGroup } },
      update: { teacherId },
      create: { name: d.name, course: d.course, period: d.period, classGroup, teacherId },
    });
  }

  for (const s of STUDENTS) {
    const email = emailFrom(s.name).replace(DOMAIN, `discente.${DOMAIN}`);
    await prisma.user.upsert({
      where: { email },
      update: { name: s.name, course: s.course, period: s.period, isDemo: true },
      create: {
        name: s.name,
        email,
        role: 'student',
        course: s.course,
        period: s.period,
        isDemo: true,
      },
    });
  }

  for (const s of SECRETARY_USERS) {
    const email = emailFrom(s.name);
    await prisma.user.upsert({
      where: { email },
      update: { name: s.name, isDemo: true },
      create: { name: s.name, email, role: 'secretary', isDemo: true },
    });
  }

  const conversations = await seedConversations(prisma);
  const [users, disciplines] = await Promise.all([prisma.user.count(), prisma.discipline.count()]);
  console.log(
    `Seed concluído: ${users} usuários, ${disciplines} disciplinas, ${conversations} chamados.`,
  );
}

main()
  .catch((err) => {
    console.error(err);
    process.exitCode = 1;
  })
  .finally(() => prisma.$disconnect());
