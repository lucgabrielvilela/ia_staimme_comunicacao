import type { AuthResponse, User } from '@staimme/shared';
import { create } from 'zustand';
import { persist } from 'zustand/middleware';

interface AuthState {
  token: string | null;
  user: User | null;
  signIn: (auth: AuthResponse) => void;
  signOut: () => void;
}

/** Sessão do login simulado, persistida no localStorage. */
export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      token: null,
      user: null,
      signIn: ({ token, user }) => set({ token, user }),
      signOut: () => set({ token: null, user: null }),
    }),
    { name: 'staimme-auth' },
  ),
);
