import { useState } from 'react';
import { BookOpen, Users } from 'lucide-react';
import { DisciplinesTab } from '../features/secretary/DisciplinesTab';
import { TeachersTab } from '../features/secretary/TeachersTab';
import { cn } from '../lib/cn';

const TABS = [
  { id: 'teachers', label: 'Professores', icon: Users },
  { id: 'disciplines', label: 'Disciplinas e turmas', icon: BookOpen },
] as const;

export function SecretaryPage() {
  const [tab, setTab] = useState<(typeof TABS)[number]['id']>('teachers');

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-2 py-6">
        <h1 className="font-display text-3xl font-semibold tracking-tight sm:text-4xl">
          Turmas e professores
        </h1>
        <p className="text-fg-muted">
          Cadastre os professores e organize as disciplinas de cada turma.
        </p>
      </div>

      <div role="tablist" className="glass flex w-fit gap-1 rounded-2xl p-1">
        {TABS.map(({ id, label, icon: Icon }) => (
          <button
            key={id}
            type="button"
            role="tab"
            aria-selected={tab === id}
            onClick={() => setTab(id)}
            className={cn(
              'flex items-center gap-2 rounded-xl px-4 py-2 text-sm transition-colors',
              tab === id ? 'bg-white/10 text-fg' : 'text-fg-muted hover:text-fg',
            )}
          >
            <Icon className="size-4" aria-hidden="true" />
            {label}
          </button>
        ))}
      </div>

      {tab === 'teachers' ? <TeachersTab /> : <DisciplinesTab />}
    </div>
  );
}
