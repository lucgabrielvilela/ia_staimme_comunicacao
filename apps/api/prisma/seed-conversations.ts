import { ISSUE_CATEGORIES, monthKey, type IssueCategory } from '@staimme/shared';
import type { PrismaClient } from '../src/lib/prisma.js';
import { mockEvaluator } from '../src/modules/ai/evaluator.js';
import { computeOverallAiScore } from '@staimme/shared';

/** Gerador pseudoaleatório com semente, para o seed sair sempre igual. */
function rng(seed: number) {
  let s = seed;
  return () => {
    s = (s * 1664525 + 1013904223) % 4294967296;
    return s / 4294967296;
  };
}

const QUESTIONS: Record<IssueCategory, string[]> = {
  nota_prova: [
    'Professor(a), posso pedir revisão da questão 3 da última prova? Acho que a correção não considerou o desenvolvimento.',
    'Minha nota da segunda avaliação ainda não apareceu no sistema acadêmico. Pode verificar?',
    'Fiquei com dúvida na correção da questão 2 da prova. Onde eu errei?',
  ],
  falta_frequencia: [
    'Estive doente na semana passada e tenho atestado médico. Como faço para justificar as faltas?',
    'Apareceu uma falta no dia 12, mas eu estava presente na aula. Pode verificar a chamada?',
    'Vou precisar faltar na próxima aula por causa do estágio. Existe alguma forma de compensar?',
  ],
  conteudo_aula: [
    'Não consegui resolver o exercício prático da última aula. Pode explicar o passo a passo?',
    'Tem algum material complementar sobre o conteúdo da aula de ontem? Fiquei com dúvida.',
    'No exemplo da aula, por que o resultado mudou quando alteramos aquele parâmetro?',
  ],
  orientacao: [
    'Queria orientação sobre o tema do projeto integrador. Pode me ajudar a definir o escopo?',
    'Estou pensando em participar da monitoria. O que o senhor(a) recomenda estudar antes?',
    'Pode indicar livros ou cursos para me aprofundar no assunto da disciplina?',
  ],
};

/** Respostas boas, medianas e fracas, para o ranking ter variedade. */
const ANSWERS: Record<'good' | 'medium' | 'poor', string[]> = {
  good: [
    'Olá! Boa pergunta. Revisei com calma: segue o passo a passo com um exemplo, e já atualizei no sistema. Veja também o material de apoio no ambiente da turma. Qualquer dúvida, me procure no horário de atendimento.',
    'Oi, tudo bem? Entendi a sua dúvida. Faça assim: primeiro revise o exemplo da aula, depois tente o exercício 4 da lista, que segue a mesma lógica. Deixei um link com material complementar. Abraço!',
    'Bom dia! Pode sim. Verifiquei a chamada e corrigi o lançamento. Para os próximos casos, envie o atestado pela secretaria e me avise por aqui. Obrigado por avisar!',
  ],
  medium: [
    'Vou verificar e te aviso. Dá uma olhada no material da aula enquanto isso.',
    'Pode ver na lista de exercícios, tem um parecido. Depois conversamos na aula.',
    'Ok, depois eu vejo isso no sistema.',
  ],
  poor: ['Na aula eu falo.', 'Ver o material.', 'Ok.'],
};

/** Perfil de cada professor no seed: qualidade das respostas, tempo e estrelas. */
const PROFILES = [
  { quality: 'good', hours: [1, 12], ratings: [5, 5, 4] },
  { quality: 'good', hours: [3, 20], ratings: [5, 4, 4] },
  { quality: 'medium', hours: [10, 36], ratings: [4, 3, 4] },
  { quality: 'good', hours: [20, 50], ratings: [4, 4, 3] },
  { quality: 'medium', hours: [30, 70], ratings: [3, 3, 2] },
  { quality: 'poor', hours: [40, 80], ratings: [2, 3, 1] },
] as const;

const HOUR = 3_600_000;

export async function seedConversations(prisma: PrismaClient) {
  const random = rng(42);
  const pick = <T>(list: readonly T[]) => list[Math.floor(random() * list.length)]!;
  const between = (min: number, max: number) => min + random() * (max - min);

  // Recria só os dados de demonstração.
  await prisma.conversation.deleteMany({ where: { student: { isDemo: true } } });
  await prisma.bonusProposal.deleteMany({ where: { teacher: { isDemo: true } } });

  const teachers = await prisma.user.findMany({
    where: { role: 'teacher', isDemo: true },
    orderBy: { name: 'asc' },
  });
  const disciplines = await prisma.discipline.findMany({ where: { teacher: { isDemo: true } } });
  const students = await prisma.user.findMany({ where: { role: 'student', isDemo: true } });
  const secretary = await prisma.user.findFirst({ where: { role: 'secretary', isDemo: true } });
  const profileOf = new Map(teachers.map((t, i) => [t.id, PROFILES[i % PROFILES.length]!]));

  const now = new Date();
  const monthStart = new Date(now.getFullYear(), now.getMonth(), 1);
  const prevStart = new Date(now.getFullYear(), now.getMonth() - 1, 1);
  const categories = Object.keys(ISSUE_CATEGORIES) as IssueCategory[];
  let count = 0;

  async function create(opts: {
    disciplineId: string;
    teacherId: string;
    studentId: string;
    course: (typeof disciplines)[number]['course'];
    period: number;
    classGroup: string;
    createdAt: Date;
    responseAt: Date | null;
    closedAt: Date | null;
    quality: 'good' | 'medium' | 'poor';
    rating: number | null;
  }) {
    const category = pick(categories);
    const question = pick(QUESTIONS[category]);
    const answer = pick(ANSWERS[opts.quality]);
    const messages = [{ senderId: opts.studentId, content: question, createdAt: opts.createdAt }];
    if (opts.responseAt)
      messages.push({ senderId: opts.teacherId, content: answer, createdAt: opts.responseAt });
    if (opts.closedAt && opts.quality !== 'poor') {
      messages.push({
        senderId: opts.studentId,
        content: 'Entendi, muito obrigado!',
        createdAt: new Date(opts.responseAt!.getTime() + 0.5 * HOUR),
      });
    }

    let evaluation = undefined;
    if (opts.closedAt) {
      const { result } = await mockEvaluator.evaluate({
        category: ISSUE_CATEGORIES[category].label,
        topic: '',
        question,
        answer,
      });
      const s = result.criterion_scores;
      evaluation = {
        create: {
          status: 'done' as const,
          rubricVersion: result.rubric_version,
          ...s,
          aiScore: computeOverallAiScore(s),
          rationale: result.rationale,
          evaluable: true,
          provider: 'mock',
          attempts: 1,
          calculatedAt: opts.closedAt,
        },
      };
    }

    await prisma.conversation.create({
      data: {
        studentId: opts.studentId,
        teacherId: opts.teacherId,
        disciplineId: opts.disciplineId,
        course: opts.course,
        period: opts.period,
        classGroup: opts.classGroup,
        category,
        suggestedTopic: pick(ISSUE_CATEGORIES[category].suggestedTopics),
        status: opts.closedAt ? 'closed' : opts.responseAt ? 'answered' : 'open',
        createdAt: opts.createdAt,
        firstResponseAt: opts.responseAt,
        closedAt: opts.closedAt,
        messages: { create: messages },
        evaluation,
        feedback:
          opts.closedAt && opts.rating
            ? { create: { rating: opts.rating, resolved: opts.rating >= 3 } }
            : undefined,
      },
    });
    count++;
  }

  for (const d of disciplines) {
    const student = students.find((s) => s.course === d.course && s.period === d.period);
    if (!student) continue;
    const profile = profileOf.get(d.teacherId)!;
    const base = {
      disciplineId: d.id,
      teacherId: d.teacherId,
      studentId: student.id,
      course: d.course,
      period: d.period,
      classGroup: d.classGroup,
      quality: profile.quality,
    };

    // Encerrados no mês anterior e no atual (o score usa a data de encerramento).
    for (const [start, end, amount] of [
      [prevStart, monthStart, 4],
      [monthStart, now, 3],
    ] as const) {
      for (let i = 0; i < amount; i++) {
        const closedAt = new Date(between(start.getTime(), end.getTime() - HOUR));
        const responseAt = new Date(closedAt.getTime() - between(1, 6) * HOUR);
        const createdAt = new Date(
          responseAt.getTime() - between(profile.hours[0], profile.hours[1]) * HOUR,
        );
        const rating = random() < 0.8 ? pick(profile.ratings) : null;
        await create({ ...base, createdAt, responseAt, closedAt, rating });
      }
    }

    // Em andamento: um respondido e um aguardando (alguns já atrasados).
    const waiting = pick([3, 30, 56]);
    await create({
      ...base,
      createdAt: new Date(now.getTime() - waiting * HOUR),
      responseAt: null,
      closedAt: null,
      rating: null,
    });
    const answeredAt = new Date(now.getTime() - between(2, 20) * HOUR);
    await create({
      ...base,
      createdAt: new Date(answeredAt.getTime() - between(1, 10) * HOUR),
      responseAt: answeredAt,
      closedAt: null,
      rating: null,
    });
  }

  // Bônus do mês anterior já revisados pela secretaria.
  if (secretary) {
    const { teacherScores } = await import('../src/modules/scoring/service.js');
    const prevMonth = monthKey(prevStart);
    for (const s of await teacherScores(prisma, prevMonth)) {
      if (!s.conversations) continue;
      await prisma.bonusProposal.create({
        data: {
          teacherId: s.teacher.id,
          month: prevMonth,
          aiComponent: s.ai,
          punctuality: s.punctuality,
          studentFeedback: s.feedback,
          score: s.score,
          tier: s.tier,
          amountCents: s.amountCents,
          status: s.score >= 700 ? 'approved' : 'rejected',
          reviewerId: secretary.id,
          reviewComment: s.score >= 700 ? null : 'Abaixo da faixa mínima de bônus.',
          reviewedAt: monthStart,
        },
      });
    }
  }

  return count;
}
