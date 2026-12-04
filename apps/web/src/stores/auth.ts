import type { AuthResponse, User } from '@staimme/shared';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

interface AuthState {
  token: string | null;
  user: User | null;
  signIn: (auth: AuthResponse) => void;
  signOut: () => void;
}

// Versões antigas guardavam a sessão no localStorage; remove para não reaproveitar.
localStorage.removeItem('staimme-auth');

/**
 * Sessão guardada no sessionStorage: sobrevive a um recarregamento da página,
 * mas ao abrir o site de novo ele começa sempre pela tela de login.
 */
export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      token: null,
      user: null,
      signIn: ({ token, user }) => set({ token, user }),
      signOut: () => set({ token: null, user: null }),
    }),
    { name: 'staimme-auth', storage: createJSONStorage(() => sessionStorage) },
  ),
);
