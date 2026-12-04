/**
 * Fundo fluido: manchas de cor desfocadas que se movem devagar atrás do vidro,
 * dando profundidade aos painéis translúcidos. Fica parado com reduced-motion.
 */
export function FluidBackground() {
  return (
    <div aria-hidden="true" className="pointer-events-none fixed inset-0 -z-10 overflow-hidden">
      <div className="absolute -top-40 -left-32 size-[38rem] animate-drift rounded-full bg-leaf-soft/35 blur-[140px] dark:bg-leaf-soft/25" />
      <div className="absolute top-1/3 -right-40 size-[34rem] animate-drift rounded-full bg-mint/70 blur-[140px] dark:bg-leaf/[0.05] [animation-delay:-12s]" />
      <div className="absolute -bottom-48 left-1/4 size-[30rem] animate-drift rounded-full bg-cream/60 blur-[120px] dark:bg-cream/60 [animation-delay:-24s]" />
      {/* Noite: brilhos de vidro nos cantos, como o fluido do One UI, respirando devagar. */}
      <div className="absolute -top-56 -right-56 hidden size-[36rem] animate-glow rounded-full bg-[radial-gradient(circle,rgb(134_198_116/0.16),transparent_65%)] dark:block" />
      <div className="absolute -bottom-64 -left-48 hidden size-[40rem] animate-glow rounded-full bg-[radial-gradient(circle,rgb(92_170_150/0.12),transparent_65%)] [animation-delay:-9s] dark:block" />
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_40%,var(--color-canvas)_100%)]" />
    </div>
  );
}
