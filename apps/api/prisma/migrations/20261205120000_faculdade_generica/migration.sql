-- Faculdade genérica: troca os cursos do cenário anterior por cursos de graduação.
ALTER TYPE "Course" RENAME VALUE 'ADS' TO 'CienciaComputacao';
ALTER TYPE "Course" RENAME VALUE 'Eletroeletronica' TO 'Psicologia';
ALTER TYPE "Course" RENAME VALUE 'MeioAmbiente' TO 'Direito';

-- Turmas no novo formato ("CC-3" em vez de "ADS-N3").
UPDATE "Discipline" SET "classGroup" = regexp_replace(regexp_replace(regexp_replace("classGroup", '^ADS-N', 'CC-'), '^ELE-N', 'PSI-'), '^MAM-N', 'DIR-')
WHERE "classGroup" ~ '^(ADS|ELE|MAM)-N';
UPDATE "Conversation" SET "classGroup" = regexp_replace(regexp_replace(regexp_replace("classGroup", '^ADS-N', 'CC-'), '^ELE-N', 'PSI-'), '^MAM-N', 'DIR-')
WHERE "classGroup" ~ '^(ADS|ELE|MAM)-N';

ALTER TABLE "User" ALTER COLUMN "institution" SET DEFAULT 'faculdade';
UPDATE "User" SET "institution" = 'faculdade' WHERE "institution" <> 'faculdade';
