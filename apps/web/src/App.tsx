import { AppShell } from './components/layout/AppShell';
import { GlassBadge } from './components/ui';
import { useApiStatus, type ApiStatus } from './hooks/useApiStatus';
import { DesignSystemPage } from './pages/DesignSystemPage';

const STATUS_TONE = { carregando: 'slate', online: 'emerald', offline: 'rose' } as const;

function ApiStatusBadge({ status }: { status: ApiStatus }) {
  return <GlassBadge tone={STATUS_TONE[status]}>API {status}</GlassBadge>;
}

export function App() {
  const apiStatus = useApiStatus();

  return (
    <AppShell headerActions={<ApiStatusBadge status={apiStatus} />}>
      <DesignSystemPage />
    </AppShell>
  );
}
