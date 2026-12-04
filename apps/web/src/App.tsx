import { useState } from 'react';
import { QueryClientProvider } from '@tanstack/react-query';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router';
import { ROLE_INFO } from '@staimme/shared';
import { ProtectedRoute } from './components/auth/ProtectedRoute';
import { UserMenu } from './components/auth/UserMenu';
import { AppShell } from './components/layout/AppShell';
import { ActivatePage } from './pages/ActivatePage';
import { DesignSystemPage } from './pages/DesignSystemPage';
import { HomePage } from './pages/HomePage';
import { LoginPage } from './pages/LoginPage';
import { NotFoundPage } from './pages/NotFoundPage';
import { RegisterPage } from './pages/RegisterPage';
import { SecretaryPage } from './pages/SecretaryPage';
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
      <Route path="design-system" element={<DesignSystemPage />} />

      <Route element={<ProtectedRoute roles={['student']} />}>
        <Route path="aluno" element={<HomePage />} />
      </Route>
      <Route element={<ProtectedRoute roles={['teacher']} />}>
        <Route path="professor" element={<HomePage />} />
      </Route>
      <Route element={<ProtectedRoute roles={['secretary']} />}>
        <Route path="secretaria" element={<HomePage />} />
        <Route path="secretaria/gestao" element={<SecretaryPage />} />
      </Route>

      <Route path="*" element={<NotFoundPage />} />
    </Routes>
  );
}

export function App() {
  const [queryClient] = useState(createQueryClient);

  return (
    <QueryClientProvider client={queryClient}>
      <BrowserRouter>
        <AppShell headerActions={<UserMenu />}>
          <AppRoutes />
        </AppShell>
      </BrowserRouter>
    </QueryClientProvider>
  );
}
