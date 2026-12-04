import { Router } from 'express';
import type { DisciplineRepository } from './repository.js';

/** Disciplinas do usuário logado: a turma do aluno ou as aulas do professor. */
export function createMyDisciplinesRouter(disciplines: DisciplineRepository): Router {
  const router = Router();

  router.get('/', async (_req, res) => {
    const user = res.locals.user!;
    if (user.role === 'student' && user.course && user.period) {
      res.json(await disciplines.list({ course: user.course, period: user.period }));
    } else if (user.role === 'teacher') {
      res.json(await disciplines.list({ teacherId: user.id }));
    } else {
      res.json([]);
    }
  });

  return router;
}
