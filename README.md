# StAimme

[![CI](https://github.com/lucgabrielvilela/ia_staimme_comunicacao/actions/workflows/ci.yml/badge.svg)](https://github.com/lucgabrielvilela/ia_staimme_comunicacao/actions/workflows/ci.yml)

O nome vem de **Stimme**, "voz" em alemão, com o **AI** de inteligência artificial no meio: a voz do aluno, ouvida com a ajuda da IA.

Plataforma de comunicação acadêmica entre alunos e professores, com avaliação de atendimento por IA e
proposta de bônus docente. O cenário do MVP é o **IFPE — Campus Garanhuns (turno noturno)**, com os
cursos de ADS, Eletroeletrônica e Meio Ambiente.

**🔗 Demo:** [iastaimmecomunicacao.vercel.app](https://iastaimmecomunicacao.vercel.app): entre como
visitante, sem cadastro, com o perfil de aluno, professor ou secretaria.

> Projeto de portfólio. Veja o [roadmap](docs/ROADMAP.md) com as decisões tomadas em cada etapa.

## Como funciona

1. A **secretaria** cadastra os professores e as disciplinas de cada turma. O professor recebe um código de primeiro acesso e já encontra as turmas prontas.
2. O **aluno** cria a conta informando curso e período e vê as disciplinas e os professores da turma.
3. O **aluno** abre um chamado escolhendo professor, categoria e um assunto sugerido.
4. O **professor** atende pela caixa de entrada organizada por turma e categoria e encerra o chamado.
   Cada mensagem nova do aluno devolve o chamado para "aguardando" e o leva ao topo da lista.
5. No encerramento, e **somente nele**, a IA avalia o atendimento (relevância, clareza, utilidade e
   cordialidade). Isso mantém o custo de IA em uma chamada por chamado, não por mensagem.
6. O backend calcula o **score mensal (0–1000)** combinando nota da IA, pontualidade e feedback do aluno.
7. A **secretaria** revisa as propostas de bônus e exporta o lote em CSV.

## Score e bônus

```
score = nota da IA × 4 + pontualidade × 3 + avaliação dos alunos × 3     (0 a 1000)
```

- **Nota da IA (0–100):** média ponderada dos critérios (relevância 30%, clareza 25%, utilidade 30%,
  cordialidade 15%), sempre recalculada no backend. O JSON da IA é validado com zod e, se a chamada
  falhar, o atendimento volta para a fila e é tentado de novo.
- **Regra de conduta:** xingamento ou desrespeito ao aluno zera a nota do atendimento antes de
  qualquer chamada de IA.
- **Pontualidade (0–100):** 100 se a primeira resposta sai em até 24h, caindo até 0 em 72h.
- **Avaliação dos alunos (0–100):** estrelas de 1 a 5 dadas ao encerrar. Sem avaliações no mês, fica neutra em 70.

| Score    | Faixa     | Bônus  |
| -------- | --------- | ------ |
| 900–1000 | Excelente | R$ 500 |
| 800–899  | Muito bom | R$ 300 |
| 700–799  | Bom       | R$ 150 |
| abaixo   | Regular   | —      |

Sem `GEMINI_API_KEY` no `.env`, a API usa um avaliador local determinístico, então o projeto roda
inteiro sem nenhuma chave.

## Stack

| Camada    | Tecnologias                                     |
| --------- | ----------------------------------------------- |
| Frontend  | React 19, TypeScript, Vite, Tailwind CSS 4      |
| Backend   | Node.js, Express 5, TypeScript, zod             |
| Banco     | PostgreSQL 17, Prisma 7                         |
| Qualidade | Vitest, ESLint, Prettier, GitHub Actions        |
| IA        | Gemini API (com mock local quando não há chave) |
| Deploy    | Vercel (web + API serverless) e Neon (Postgres) |

## Destaques

- **Tema claro e escuro**, com troca animada e preferência salva antes do primeiro paint.
- **Status por cor** nos chamados: aguardando, respondido, atrasado e encerrado.
- **IA tolerante a falhas:** resposta validada com zod, nova tentativa automática e botão
  "Tentar novamente" para o professor.
- **Rotas carregadas sob demanda** e pacote compartilhado sem efeitos colaterais, para um bundle menor.

## Estrutura

```
apps/
  web/        # SPA React
  api/        # API REST (Express + Prisma)
packages/
  shared/     # Tipos, constantes de domínio e schemas zod usados por web e api
docs/         # Roadmap e documentação
```

## Rodando localmente

Pré-requisitos: Node.js 22+ e Docker.

```bash
npm install
cp apps/api/.env.example apps/api/.env
npm run db:up        # sobe o PostgreSQL no Docker
npm run db:migrate   # cria as tabelas
npm run db:seed      # turmas, professores, alunos e ~200 chamados de exemplo
npm run dev          # API em :3333 e web em :5173
```

## Deploy

O projeto roda como um único projeto na Vercel:

- **Web:** o build do Vite é servido como site estático, com fallback para a SPA.
- **API:** o Express roda como função serverless em `api/index.js`. A avaliação de IA continua
  depois da resposta com `waitUntil`.
- **Banco:** Postgres na Neon. O build aplica as migrations e, em produção, roda o seed.

Variáveis na Vercel: `DATABASE_URL` (criada pela integração com a Neon), `AUTH_SECRET` e, opcionalmente,
`GEMINI_API_KEY`.

## Acesso

- **Visitante:** na tela inicial, "Explorar como visitante" entra sem senha como qualquer perfil do seed.
- **Aluno:** "Criar conta", informando curso e período.
- **Professor:** a secretaria cadastra e gera um código; o professor usa em "Primeiro acesso" para criar a senha.

## Scripts

| Comando             | O que faz                                |
| ------------------- | ---------------------------------------- |
| `npm run dev`       | Sobe API e web em modo desenvolvimento   |
| `npm test`          | Roda os testes de todos os pacotes       |
| `npm run lint`      | ESLint no monorepo                       |
| `npm run typecheck` | Verificação de tipos em todos os pacotes |
| `npm run build`     | Build de produção                        |
