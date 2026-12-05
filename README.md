<div align="center">

<img src="apps/web/public/logo.png" alt="Logo do StAimme" width="88" />

# StAimme

**A voz do aluno, ouvida de verdade.**

Comunicação entre alunos e professores, com avaliação de atendimento por IA, score mensal e proposta de bônus docente.

### [🚀 Abrir a demo ao vivo](https://iastaimmecomunicacao.vercel.app)

Entre como visitante, sem cadastro, com o perfil de aluno, professor ou secretaria.

[![Demo](https://img.shields.io/badge/demo-online-4c8a39?logo=vercel&logoColor=white)](https://iastaimmecomunicacao.vercel.app)
[![CI](https://github.com/lucgabrielvilela/ia_staimme_comunicacao/actions/workflows/ci.yml/badge.svg)](https://github.com/lucgabrielvilela/ia_staimme_comunicacao/actions/workflows/ci.yml)
![React](https://img.shields.io/badge/React_19-20232a?logo=react&logoColor=61dafb)
![TypeScript](https://img.shields.io/badge/TypeScript-3178c6?logo=typescript&logoColor=white)
![Node.js](https://img.shields.io/badge/Express_5-339933?logo=nodedotjs&logoColor=white)
![PostgreSQL](https://img.shields.io/badge/PostgreSQL-4169e1?logo=postgresql&logoColor=white)
![Gemini](https://img.shields.io/badge/Gemini_API-8e75b2?logo=googlegemini&logoColor=white)

</div>

---

## Sobre

O nome vem de **Stimme**, "voz" em alemão, com o **AI** de inteligência artificial no meio.

O aluno abre um chamado direto com o professor da sua turma, e o professor atende por uma caixa de
entrada organizada por turma e categoria. Quando o atendimento é encerrado, uma IA avalia a resposta.
Essa nota, junto com a pontualidade e a avaliação do aluno, vira um **score mensal de 0 a 1000**, que a
secretaria usa para revisar as propostas de bônus dos professores.

A demonstração usa uma **faculdade fictícia** com os cursos de Ciência da Computação, Psicologia e
Direito. Todos os nomes e dados são inventados.

> Projeto de portfólio. O [roadmap](docs/ROADMAP.md) registra as decisões tomadas em cada etapa.

## Experimente

| Perfil         | O que dá para fazer                                                                    |
| -------------- | -------------------------------------------------------------------------------------- |
| **Aluno**      | Abrir chamados, conversar com o professor e avaliar o atendimento com estrelas         |
| **Professor**  | Responder pela caixa de entrada, encerrar chamados e ver a nota da IA e o score        |
| **Secretaria** | Cadastrar professores e disciplinas, aprovar ou recusar bônus e exportar o lote em CSV |

Na [tela de login](https://iastaimmecomunicacao.vercel.app/login), a aba **Visitante** entra sem senha
em qualquer perfil de demonstração. Também dá para criar uma conta de aluno de verdade em "Criar conta".

## Como funciona

1. A **secretaria** cadastra os professores e as disciplinas de cada turma. O professor recebe um
   código de primeiro acesso e já encontra as turmas prontas.
2. O **aluno** cria a conta com curso e período e vê as disciplinas e os professores da turma.
3. O **aluno** abre um chamado escolhendo professor, categoria e um assunto sugerido.
4. O **professor** responde e encerra o chamado. Cada mensagem nova do aluno devolve o chamado para
   "aguardando" e o leva ao topo da lista.
5. No encerramento, e **somente nele**, a IA avalia o atendimento. Isso mantém o custo em uma chamada
   de IA por chamado, não por mensagem.
6. O backend calcula o **score mensal** de cada professor.
7. A **secretaria** revisa as propostas de bônus e exporta o lote em CSV.

## Score e bônus

```
score = nota da IA × 4 + pontualidade × 3 + avaliação dos alunos × 3     (0 a 1000)
```

- **Nota da IA (0–100):** média ponderada de relevância (30%), clareza (25%), utilidade (30%) e
  cordialidade (15%), sempre recalculada no backend.
- **Regra de conduta:** xingamento ou desrespeito ao aluno zera a nota antes de qualquer chamada de IA.
- **Pontualidade (0–100):** 100 se a primeira resposta sai em até 24h, caindo até 0 em 72h.
- **Avaliação dos alunos (0–100):** estrelas de 1 a 5 dadas ao encerrar. Sem avaliações no mês, fica
  neutra em 70.

| Score    | Faixa     | Bônus  |
| -------- | --------- | ------ |
| 900–1000 | Excelente | R$ 500 |
| 800–899  | Muito bom | R$ 300 |
| 700–799  | Bom       | R$ 150 |
| abaixo   | Regular   | —      |

## Destaques

- **IA tolerante a falhas:** o JSON da Gemini é validado com zod. Se a chamada falhar, o atendimento
  volta para a fila, e o professor ainda tem o botão "Tentar novamente".
- **Funciona sem chave:** sem `GEMINI_API_KEY`, a API usa um avaliador local determinístico.
- **Tipos compartilhados:** front e back usam os mesmos tipos e schemas zod, em um monorepo.
- **Tema claro e escuro**, com troca animada e preferência aplicada antes do primeiro paint.
- **Status por cor** nos chamados: aguardando, respondido, atrasado e encerrado.
- **Bundle enxuto:** páginas carregadas sob demanda e pacote compartilhado sem efeitos colaterais.
- **Qualidade:** testes com Vitest, ESLint, Prettier e CI no GitHub Actions.

## Stack

| Camada    | Tecnologias                                                |
| --------- | ---------------------------------------------------------- |
| Frontend  | React 19, TypeScript, Vite, Tailwind CSS 4, TanStack Query |
| Backend   | Node.js, Express 5, TypeScript, zod                        |
| Banco     | PostgreSQL 17, Prisma 7                                    |
| IA        | Gemini API, com avaliador local quando não há chave        |
| Qualidade | Vitest, Testing Library, ESLint, Prettier, GitHub Actions  |
| Deploy    | Vercel (site e API serverless) e Neon (Postgres)           |

## Estrutura

```
apps/
  web/        # SPA em React
  api/        # API REST (Express + Prisma)
packages/
  shared/     # Tipos, regras de domínio e schemas zod usados por web e api
api/          # Entrada da função serverless na Vercel
docs/         # Roadmap
```

## Rodando localmente

Pré-requisitos: Node.js 22+ e Docker.

```bash
npm install
cp apps/api/.env.example apps/api/.env
npm run db:up        # sobe o PostgreSQL no Docker
npm run db:migrate   # cria as tabelas
npm run db:seed      # cursos, professores, alunos e ~200 chamados de exemplo
npm run dev          # API em :3333 e web em :5173
```

| Comando             | O que faz                                |
| ------------------- | ---------------------------------------- |
| `npm run dev`       | Sobe API e web em modo desenvolvimento   |
| `npm test`          | Roda os testes de todos os pacotes       |
| `npm run lint`      | ESLint no monorepo                       |
| `npm run typecheck` | Verificação de tipos em todos os pacotes |
| `npm run build`     | Build de produção                        |

## Deploy

Tudo roda em um único projeto na Vercel:

- **Site:** o build do Vite é servido como arquivos estáticos, com fallback para a SPA.
- **API:** o Express roda como função serverless em `api/index.js`. A avaliação de IA continua depois
  da resposta com `waitUntil`.
- **Banco:** Postgres na Neon. O build aplica as migrations e, em produção, recria os dados de
  demonstração.

Variáveis de ambiente: `DATABASE_URL` (criada pela integração com a Neon), `AUTH_SECRET` e,
opcionalmente, `GEMINI_API_KEY`.

## Autor

Feito por **Lucas Vilela**.

[![LinkedIn](https://img.shields.io/badge/LinkedIn-0a66c2?logo=linkedin&logoColor=white)](https://www.linkedin.com/in/lucgabrielvilela/)
[![GitHub](https://img.shields.io/badge/GitHub-181717?logo=github&logoColor=white)](https://github.com/lucgabrielvilela)
[![E-mail](https://img.shields.io/badge/E--mail-lucas.gvilela@outlook.com-4c8a39?logo=maildotru&logoColor=white)](mailto:lucas.gvilela@outlook.com)
