import { useEffect, useState } from 'react';

export type ApiStatus = 'carregando' | 'online' | 'offline';

export function useApiStatus(): ApiStatus {
  const [status, setStatus] = useState<ApiStatus>('carregando');

  useEffect(() => {
    const controller = new AbortController();
    fetch('/api/health', { signal: controller.signal })
      .then((res) => setStatus(res.ok ? 'online' : 'offline'))
      .catch((err: unknown) => {
        if (!(err instanceof DOMException && err.name === 'AbortError')) setStatus('offline');
      });
    return () => controller.abort();
  }, []);

  return status;
}
