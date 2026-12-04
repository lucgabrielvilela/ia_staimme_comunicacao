import { useState } from 'react';
import { useNavigate } from 'react-router';
import { ROLE_INFO, type AuthResponse } from '@staimme/shared';
import { api, ApiError } from '../../lib/api';
import { useAuthStore } from '../../stores/auth';

/**
 * Envia um formulário de autenticação, guarda a sessão e leva o usuário para a
 * página do seu perfil. Expõe o erro geral e os erros por campo da API.
 */
export function useSignIn(path: string) {
  const signIn = useAuthStore((s) => s.signIn);
  const navigate = useNavigate();
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [fields, setFields] = useState<Record<string, string>>({});

  async function submit(body: unknown) {
    setPending(true);
    setError(null);
    setFields({});
    try {
      const auth = await api<AuthResponse>(path, { method: 'POST', body: JSON.stringify(body) });
      signIn(auth);
      navigate(ROLE_INFO[auth.user.role].home, { replace: true });
    } catch (err) {
      setError((err as Error).message);
      if (err instanceof ApiError) setFields(err.fields);
      setPending(false);
    }
  }

  return { submit, pending, error, fields };
}
