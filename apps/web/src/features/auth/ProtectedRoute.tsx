import { Navigate, Outlet, useLocation } from 'react-router';
import { ROLE_INFO, type UserRole } from '@staimme/shared';
import { useAuthStore } from '../../stores/auth';

export interface ProtectedRouteProps {
  /** Perfis com acesso. Sem valor, basta estar logado. */
  roles?: UserRole[];
}

/**
 * Sem sessão: manda para o login. Perfil sem acesso: manda para a página
 * inicial do próprio perfil.
 */
export function ProtectedRoute({ roles }: ProtectedRouteProps) {
  const user = useAuthStore((s) => s.user);
  const location = useLocation();

  if (!user) return <Navigate to="/login" replace state={{ from: location.pathname }} />;
  if (roles && !roles.includes(user.role)) {
    return <Navigate to={ROLE_INFO[user.role].home} replace />;
  }
  return <Outlet />;
}
