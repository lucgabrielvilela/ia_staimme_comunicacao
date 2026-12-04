import { useState, type MouseEvent } from 'react';
import { flushSync } from 'react-dom';
import { Moon, Sun } from 'lucide-react';
import { cn } from '../../lib/cn';
import { applyTheme, currentTheme, type Theme } from '../../lib/theme';

function prefersReducedMotion() {
  return (
    typeof window.matchMedia === 'function' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches
  );
}

/** Alterna entre o modo diurno e o noturno; o novo tema abre em círculo a partir do botão. */
export function ThemeToggle() {
  const [theme, setTheme] = useState<Theme>(currentTheme);
  const dark = theme === 'dark';

  function toggle(event: MouseEvent<HTMLButtonElement>) {
    const next: Theme = dark ? 'light' : 'dark';
    const swap = () => {
      flushSync(() => setTheme(next));
      applyTheme(next);
    };

    // Sem animação quando o navegador não suporta, o usuário pede menos movimento ou a aba está oculta.
    if (!document.startViewTransition || prefersReducedMotion() || document.hidden) {
      swap();
      return;
    }

    const { left, top, width, height } = event.currentTarget.getBoundingClientRect();
    const x = left + width / 2;
    const y = top + height / 2;
    const radius = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));

    const transition = document.startViewTransition(swap);
    // Se o navegador cancelar a animação, o tema já trocou; só não há o círculo.
    transition.finished.catch(() => {});
    transition.ready
      .then(() => {
        document.documentElement.animate(
          { clipPath: [`circle(0px at ${x}px ${y}px)`, `circle(${radius}px at ${x}px ${y}px)`] },
          {
            duration: 650,
            easing: 'cubic-bezier(0.4, 0, 0.2, 1)',
            pseudoElement: '::view-transition-new(root)',
          },
        );
      })
      .catch(() => {});
  }

  return (
    <button
      type="button"
      onClick={toggle}
      aria-label={dark ? 'Ativar modo diurno' : 'Ativar modo noturno'}
      title={dark ? 'Modo diurno' : 'Modo noturno'}
      className="relative flex size-9 shrink-0 items-center justify-center rounded-full text-fg-muted transition-colors hover:bg-ink/[0.07] hover:text-fg focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-leaf"
    >
      <Sun
        aria-hidden="true"
        className={cn(
          'absolute size-[18px] transition-all duration-500',
          dark ? 'scale-50 rotate-90 opacity-0' : 'scale-100 rotate-0 opacity-100',
        )}
      />
      <Moon
        aria-hidden="true"
        className={cn(
          'absolute size-[18px] transition-all duration-500',
          dark ? 'scale-100 rotate-0 opacity-100' : 'scale-50 -rotate-90 opacity-0',
        )}
      />
    </button>
  );
}
