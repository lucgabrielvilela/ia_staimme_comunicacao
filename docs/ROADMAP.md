# Roadmap — StAimme MVP

Plano de 6 sprints (~1 semana cada) baseado no Documento de Requisitos v1.0,
com diferenciais de portfólio incluídos.

## Sprint 0 — Fundação ✅

- Monorepo: `apps/web` (React + Vite + TS), `apps/api` (Express + TS), `packages/shared` (tipos + schemas zod)
- PostgreSQL + Prisma, seed com cursos, turmas, disciplinas e professores de uma faculdade fictícia
- ESLint/Prettier, CI no GitHub Actions (lint + typecheck + testes)
- README inicial
- **Diferencial:** tipos e schemas compartilhados entre front e back (fonte única)

## Sprint 1 — Design System (Fase 1) ✅

- Tailwind CSS 4 com tema escuro grafite, vidro fluido inspirado no One UI e verde como destaque
- `Button`, `Card`, `Input`, `StatusTag`, layout base e página do design system

## Sprint 2 — Auth e Navegação (Fase 2) ✅

- Login simulado com troca de perfil (Aluno / Professor / Secretaria)
- Rotas protegidas por perfil
- **Diferencial:** botões "Entrar como…" com dados demo prontos

## Sprint 2.5 — Cadastro e gestão pela Secretaria ✅

- Login real com e-mail e senha (hash), mantendo o acesso de demonstração para visitantes
- Cadastro do aluno: nome, e-mail, senha, curso e período
- Painel da secretaria: cadastrar professores, disciplinas e turmas e vincular professor à disciplina
- Primeiro acesso do professor: a secretaria cadastra o e-mail e o professor define a senha
- Aluno vê automaticamente as disciplinas e professores da sua turma

## Sprint 3 — Chat e Atendimento (Fase 3) ✅

- Aluno: curso → período → professor → categoria → assunto sugerido → chat
- Professor: inbox por turma/disciplina, filtro por categoria, responder e encerrar
- **Diferencial:** SLA visual (amarelo > 24h, vermelho > 48h sem resposta) — base da métrica de pontualidade
- **Diferencial:** avaliação do aluno em 1 clique ao encerrar ("Resolveu?" + estrelas) — supre o `Feedback_Aluno`

## Sprint 4 — IA Low-Cost (Fase 4) ✅

- `POST /conversations/:id/close` dispara a Gemini (mock automático sem chave)
- **Diferencial:** IA à prova de falha — validação zod do JSON, média ponderada recalculada no backend, retry em fila se a chamada falhar
- **Diferencial:** score explicável — rationale da IA + conta do score visíveis ao professor

## Sprint 5 — Score, Bônus e Secretaria (Fase 5) ✅

- Motor de score mensal (0–1000) e tabela de bônus
- Painel do professor (score acumulado + prévia do bônus)
- Painel da secretaria: aprovar/rejeitar proposta com comentário e histórico, exportar CSV
- **Diferencial:** testes unitários do motor de score

## Sprint 6 — Deploy e acabamento ✅

- Deploy gratuito: web e API em um só projeto na Vercel, banco na Neon
- Tema escuro, cores de status e animações
- Botão para refazer uma avaliação de IA que falhou

## Próximos passos

- Várias instituições: a secretaria cadastra a própria escola e os cursos
- GIF de demonstração no README

## Bônus (se sobrar tempo)

- Painel de economia de IA: chamadas feitas vs. "1 por mensagem", tokens e custo estimado
- Detecção de chamados duplicados (categoria + assunto + turma) com resposta em lote

## Lacunas do documento a decidir

| Lacuna                        | Proposta padrão                                          | Quando   |
| ----------------------------- | -------------------------------------------------------- | -------- |
| Faixas de bônus abaixo de 900 | 800–899 R$ 300 · 700–799 R$ 150 · < 700 sem bônus        | Sprint 5 |
| Pontualidade (0–100)          | 100 se 1ª resposta ≤ 24h, decai linearmente até 0 em 72h | Sprint 3 |
| Feedback do aluno (0–100)     | estrelas 1–5 → 0–100                                     | Sprint 3 |
| Status `answered`             | quando o professor envia a 1ª resposta                   | Sprint 3 |
| Perfil RH do documento        | renomeado para Secretaria (contexto acadêmico)           | Sprint 2 |
| Papel `manager`               | fora do MVP                                              | —        |
| `overall_ai_score`            | sempre recalculado no backend pelos pesos                | Sprint 4 |
