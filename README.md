# StAimme

[![CI](https://github.com/lucgabrielvilela/ia_staimme_comunicacao/actions/workflows/ci.yml/badge.svg)](https://github.com/lucgabrielvilela/ia_staimme_comunicacao/actions/workflows/ci.yml)

Plataforma de comunicação acadêmica entre alunos e professores, com avaliação de atendimento por IA e
proposta de bônus docente. O cenário do MVP é o **IFPE — Campus Garanhuns (turno noturno)**, com os
cursos de ADS, Eletroeletrônica e Meio Ambiente.

> Projeto de portfólio em desenvolvimento. Veja o [roadmap](docs/ROADMAP.md).

## Como funciona

1. A **secretaria** cadastra os professores e as disciplinas de cada turma. O professor recebe um código de primeiro acesso e já encontra as turmas prontas.
2. O **aluno** cria a conta informando curso e período e vê as disciplinas e os professores da turma.
3. O **aluno** abre um chamado escolhendo professor, categoria e um assunto sugerido.
4. O **professor** atende pela caixa de entrada organizada por turma e categoria e encerra o chamado.
5. No encerramento, e **somente nele**, a IA avalia o atendimento (relevância, clareza, utilidade e
   cordialidade). Isso mantém o custo de IA em uma chamada por chamado, não por mensagem.
6. O backend calcula o **score mensal (0–1000)** combinando nota da IA, pontualidade e feedback do aluno.
7. A **secretaria** revisa as propostas de bônus e exporta o lote em CSV.

## Stack

| Camada    | Tecnologias                                     |
| --------- | ----------------------------------------------- |
| Frontend  | React 19, TypeScript, Vite, Tailwind CSS 4      |
| Backend   | Node.js, Express 5, TypeScript, zod             |
| Banco     | PostgreSQL 17, Prisma 7                         |
| Qualidade | Vitest, ESLint, Prettier, GitHub Actions        |
| IA        | Gemini API (com mock local quando não há chave) |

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
npm run db:seed      # cursos, disciplinas, professores, alunos e secretaria fictícios
npm run dev          # API em :3333 e web em :5173
```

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
