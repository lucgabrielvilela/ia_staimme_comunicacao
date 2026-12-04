import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { render } from '@testing-library/react';
import type { ReactNode } from 'react';
import { MemoryRouter } from 'react-router';
import { vi } from 'vitest';

/** Renderiza com router e um QueryClient novo (sem retry) por teste. */
export function renderWithProviders(ui: ReactNode, { path = '/' } = {}) {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return render(
    <QueryClientProvider client={client}>
      <MemoryRouter initialEntries={[path]}>{ui}</MemoryRouter>
    </QueryClientProvider>,
  );
}

export function json(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), { status });
}

/** Mock de fetch que responde por rota: `{ 'GET /api/x': body }`. */
export function mockApi(routes: Record<string, unknown | (() => Response)>) {
  const fn = vi.fn(async (url: string, init?: RequestInit) => {
    const key = `${init?.method ?? 'GET'} ${url}`;
    const route = routes[key];
    if (route === undefined) return json({ error: `Rota não mockada: ${key}` }, 404);
    return typeof route === 'function' ? (route as () => Response)() : json(route);
  });
  vi.stubGlobal('fetch', fn);
  return fn;
}
