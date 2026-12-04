import { lazy, Suspense, useState, type ComponentType } from 'react';
import { QueryClientProvider } from '@tanstack/react-query';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router';
import { ROLE_INFO } from '@staimme/shared';
import { ProtectedRoute } from './features/auth/ProtectedRoute';
import { UserMenu } from './features/auth/UserMenu';
import { MainNav } from './features/auth/MainNav';
import { AppShell } from './components/layout/AppShell';
import { LoginPage } from './features/auth/LoginPage';
import { createQueryClient } from './lib/queryClient';
import { useAuthStore } from './stores/auth';

/** Carrega a página só quando ela é aberta: o login chega primeiro e mais leve. */
function page<K extends string>(load: () => Promise<Record<K, ComponentType>>, name: K) {
  return lazy(() => load().then((m) => ({ default: m[name] })));
}

const ActivatePage = page(() => import('./features/auth/ActivatePage'), 'ActivatePage');
const NotFoundPage = page(() => import('./pages/NotFoundPage'), 'NotFoundPage');
const RegisterPage = page(() => import('./features/auth/RegisterPage'), 'RegisterPage');
const SecretaryPage = page(() => import('./features/secretary/SecretaryPage'), 'SecretaryPage');
const BonusPage = page(() => import('./features/secretary/BonusPage'), 'BonusPage');
const StudentHome = page(() => import('./features/student/StudentHome'), 'StudentHome');
const TeacherHome = page(() => import('./features/teacher/TeacherHome'), 'TeacherHome');
const ScorePage = page(() => import('./features/score/ScorePage'), 'ScorePage');
const NewConversationPage = page(
  () => import('./features/chat/NewConversationPage'),
  'NewConversationPage',
);
const ConversationPage = page(() => import('./features/chat/ConversationPage'), 'ConversationPage');

function RootRedirect() {
  const user = useAuthStore((s) => s.user);
  return <Navigate to={user ? ROLE_INFO[user.role].home : '/login'} replace />;
}

export function AppRoutes() {
  return (
    <Suspense fallback={<p className="py-10 text-center text-sm text-fg-muted">Carregando…</p>}>
      <Routes>
        <Route index element={<RootRedirect />} />
        <Route path="login" element={<LoginPage />} />
        <Route path="cadastro" element={<RegisterPage />} />
        <Route path="primeiro-acesso" element={<ActivatePage />} />

        <Route element={<ProtectedRoute roles={['student']} />}>
          <Route path="aluno" element={<StudentHome />} />
          <Route path="aluno/novo" element={<NewConversationPage />} />
        </Route>
        <Route element={<ProtectedRoute roles={['teacher']} />}>
          <Route path="professor" element={<TeacherHome />} />
          <Route path="professor/desempenho" element={<ScorePage />} />
        </Route>
        <Route element={<ProtectedRoute roles={['secretary']} />}>
          <Route path="secretaria" element={<BonusPage />} />
          <Route path="secretaria/gestao" element={<SecretaryPage />} />
        </Route>

        <Route element={<ProtectedRoute roles={['student', 'teacher']} />}>
          <Route path="chamados/:id" element={<ConversationPage />} />
        </Route>

        <Route path="*" element={<NotFoundPage />} />
      </Routes>
    </Suspense>
  );
}

export function App() {
  const user = useAuthStore((s) => s.user);
  const [queryClient] = useState(createQueryClient);

  return (
    <QueryClientProvider client={queryClient}>
      <BrowserRouter>
        <AppShell nav={user ? <MainNav /> : undefined} headerActions={<UserMenu />}>
          <AppRoutes />
        </AppShell>
      </BrowserRouter>
    </QueryClientProvider>
  );
}
