import { classGroupCode } from '@staimme/shared';
import { createPrismaClient } from '../src/lib/prisma.js';
import { seedConversations } from './seed-conversations.js';
import { DISCIPLINES, SECRETARY_USERS, STUDENTS, TEACHERS } from './seed-data.js';

/** Domínio fictício da faculdade de demonstração. */
const DOMAIN = 'staimme.edu.br';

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

/** E-mails dos perfis de demonstração atuais. */
function demoEmails(): string[] {
  return [
    ...TEACHERS.map((t) => emailFrom(t.name)),
    ...STUDENTS.map((s) => studentEmail(s.name)),
    ...SECRETARY_USERS.map((s) => emailFrom(s.name)),
  ];
}

function studentEmail(name: string): string {
  return emailFrom(name).replace(DOMAIN, `aluno.${DOMAIN}`);
}

/** Remove perfis de demonstração que saíram do seed, com as disciplinas e chamados deles. */
async function removeStaleDemoUsers() {
  const stale = await prisma.user.findMany({
    where: { isDemo: true, email: { notIn: demoEmails() } },
    select: { id: true },
  });
  const ids = stale.map((u) => u.id);
  if (!ids.length) return;
  await prisma.conversation.deleteMany({
    where: {
      OR: [
        { studentId: { in: ids } },
        { teacherId: { in: ids } },
        { discipline: { teacherId: { in: ids } } },
      ],
    },
  });
  await prisma.bonusProposal.deleteMany({
    where: { OR: [{ teacherId: { in: ids } }, { reviewerId: { in: ids } }] },
  });
  await prisma.discipline.deleteMany({ where: { teacherId: { in: ids } } });
  await prisma.user.deleteMany({ where: { id: { in: ids } } });
  console.log(`Removidos ${ids.length} perfis de demonstração antigos.`);
}

async function main() {
  await removeStaleDemoUsers();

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
    const email = studentEmail(s.name);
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
