import { useState } from 'react';
import { QueryClientProvider } from '@tanstack/react-query';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router';
import { ROLE_INFO } from '@staimme/shared';
import { ProtectedRoute } from './features/auth/ProtectedRoute';
import { UserMenu } from './features/auth/UserMenu';
import { MainNav } from './features/auth/MainNav';
import { AppShell } from './components/layout/AppShell';
import { ActivatePage } from './features/auth/ActivatePage';
import { LoginPage } from './features/auth/LoginPage';
import { NotFoundPage } from './pages/NotFoundPage';
import { RegisterPage } from './features/auth/RegisterPage';
import { SecretaryPage } from './features/secretary/SecretaryPage';
import { BonusPage } from './features/secretary/BonusPage';
import { StudentHome } from './features/student/StudentHome';
import { TeacherHome } from './features/teacher/TeacherHome';
import { ScorePage } from './features/score/ScorePage';
import { NewConversationPage } from './features/chat/NewConversationPage';
import { ConversationPage } from './features/chat/ConversationPage';
import { createQueryClient } from './lib/queryClient';
import { useAuthStore } from './stores/auth';

function RootRedirect() {
  const user = useAuthStore((s) => s.user);
  return <Navigate to={user ? ROLE_INFO[user.role].home : '/login'} replace />;
}

export function AppRoutes() {
  return (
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
