-- CreateEnum
CREATE TYPE "Role" AS ENUM ('student', 'teacher', 'rh');

-- CreateEnum
CREATE TYPE "Course" AS ENUM ('ADS', 'Eletroeletronica', 'MeioAmbiente');

-- CreateEnum
CREATE TYPE "IssueCategory" AS ENUM ('nota_prova', 'falta_frequencia', 'conteudo_aula', 'orientacao');

-- CreateEnum
CREATE TYPE "ConversationStatus" AS ENUM ('open', 'answered', 'closed');

-- CreateEnum
CREATE TYPE "EvaluationStatus" AS ENUM ('pending', 'done', 'failed');

-- CreateEnum
CREATE TYPE "BonusStatus" AS ENUM ('pending', 'approved', 'rejected');

-- CreateTable
CREATE TABLE "User" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "role" "Role" NOT NULL,
    "institution" TEXT NOT NULL DEFAULT 'IFPE_Garanhuns',
    "course" "Course",
    "period" INTEGER,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "User_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Discipline" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "course" "Course" NOT NULL,
    "period" INTEGER NOT NULL,
    "classGroup" TEXT NOT NULL,
    "teacherId" TEXT NOT NULL,

    CONSTRAINT "Discipline_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Conversation" (
    "id" TEXT NOT NULL,
    "studentId" TEXT NOT NULL,
    "teacherId" TEXT NOT NULL,
    "disciplineId" TEXT NOT NULL,
    "course" "Course" NOT NULL,
    "period" INTEGER NOT NULL,
    "classGroup" TEXT NOT NULL,
    "category" "IssueCategory" NOT NULL,
    "suggestedTopic" TEXT NOT NULL,
    "status" "ConversationStatus" NOT NULL DEFAULT 'open',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "firstResponseAt" TIMESTAMP(3),
    "closedAt" TIMESTAMP(3),

    CONSTRAINT "Conversation_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Message" (
    "id" TEXT NOT NULL,
    "conversationId" TEXT NOT NULL,
    "senderId" TEXT NOT NULL,
    "content" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "Message_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Evaluation" (
    "id" TEXT NOT NULL,
    "conversationId" TEXT NOT NULL,
    "status" "EvaluationStatus" NOT NULL DEFAULT 'pending',
    "rubricVersion" TEXT,
    "relevance" DOUBLE PRECISION,
    "clarity" DOUBLE PRECISION,
    "helpfulness" DOUBLE PRECISION,
    "cordiality" DOUBLE PRECISION,
    "aiScore" DOUBLE PRECISION,
    "rationale" TEXT,
    "evaluable" BOOLEAN,
    "attempts" INTEGER NOT NULL DEFAULT 0,
    "lastError" TEXT,
    "tokensUsed" INTEGER,
    "calculatedAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "Evaluation_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "StudentFeedback" (
    "id" TEXT NOT NULL,
    "conversationId" TEXT NOT NULL,
    "resolved" BOOLEAN NOT NULL,
    "rating" INTEGER NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "StudentFeedback_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "BonusProposal" (
    "id" TEXT NOT NULL,
    "teacherId" TEXT NOT NULL,
    "month" TEXT NOT NULL,
    "aiComponent" DOUBLE PRECISION NOT NULL,
    "punctuality" DOUBLE PRECISION NOT NULL,
    "studentFeedback" DOUBLE PRECISION NOT NULL,
    "score" DOUBLE PRECISION NOT NULL,
    "tier" TEXT NOT NULL,
    "amountCents" INTEGER NOT NULL,
    "status" "BonusStatus" NOT NULL DEFAULT 'pending',
    "reviewerId" TEXT,
    "reviewComment" TEXT,
    "reviewedAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "BonusProposal_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "User_email_key" ON "User"("email");

-- CreateIndex
CREATE INDEX "Discipline_teacherId_idx" ON "Discipline"("teacherId");

-- CreateIndex
CREATE UNIQUE INDEX "Discipline_name_classGroup_key" ON "Discipline"("name", "classGroup");

-- CreateIndex
CREATE INDEX "Conversation_teacherId_status_idx" ON "Conversation"("teacherId", "status");

-- CreateIndex
CREATE INDEX "Conversation_studentId_idx" ON "Conversation"("studentId");

-- CreateIndex
CREATE INDEX "Message_conversationId_createdAt_idx" ON "Message"("conversationId", "createdAt");

-- CreateIndex
CREATE UNIQUE INDEX "Evaluation_conversationId_key" ON "Evaluation"("conversationId");

-- CreateIndex
CREATE INDEX "Evaluation_status_idx" ON "Evaluation"("status");

-- CreateIndex
CREATE UNIQUE INDEX "StudentFeedback_conversationId_key" ON "StudentFeedback"("conversationId");

-- CreateIndex
CREATE UNIQUE INDEX "BonusProposal_teacherId_month_key" ON "BonusProposal"("teacherId", "month");

-- AddForeignKey
ALTER TABLE "Discipline" ADD CONSTRAINT "Discipline_teacherId_fkey" FOREIGN KEY ("teacherId") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Conversation" ADD CONSTRAINT "Conversation_studentId_fkey" FOREIGN KEY ("studentId") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Conversation" ADD CONSTRAINT "Conversation_teacherId_fkey" FOREIGN KEY ("teacherId") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Conversation" ADD CONSTRAINT "Conversation_disciplineId_fkey" FOREIGN KEY ("disciplineId") REFERENCES "Discipline"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Message" ADD CONSTRAINT "Message_conversationId_fkey" FOREIGN KEY ("conversationId") REFERENCES "Conversation"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Message" ADD CONSTRAINT "Message_senderId_fkey" FOREIGN KEY ("senderId") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Evaluation" ADD CONSTRAINT "Evaluation_conversationId_fkey" FOREIGN KEY ("conversationId") REFERENCES "Conversation"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "StudentFeedback" ADD CONSTRAINT "StudentFeedback_conversationId_fkey" FOREIGN KEY ("conversationId") REFERENCES "Conversation"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "BonusProposal" ADD CONSTRAINT "BonusProposal_teacherId_fkey" FOREIGN KEY ("teacherId") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "BonusProposal" ADD CONSTRAINT "BonusProposal_reviewerId_fkey" FOREIGN KEY ("reviewerId") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;
