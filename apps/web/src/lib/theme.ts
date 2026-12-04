export type Theme = 'light' | 'dark';

export const THEME_KEY = 'staimme-theme';

/** Cor da barra do navegador no celular, acompanhando o tema. */
const BAR_COLORS: Record<Theme, string> = { light: '#3f772f', dark: '#070b08' };

export function currentTheme(): Theme {
  return document.documentElement.classList.contains('dark') ? 'dark' : 'light';
}

export function applyTheme(theme: Theme) {
  document.documentElement.classList.toggle('dark', theme === 'dark');
  document.querySelector('meta[name="theme-color"]')?.setAttribute('content', BAR_COLORS[theme]);
  try {
    localStorage.setItem(THEME_KEY, theme);
  } catch {
    // Navegação privada sem armazenamento: o tema vale só para esta visita.
  }
}
