import { Link } from 'react-router';
import { Card } from '../components/ui';

export function NotFoundPage() {
  return (
    <Card className="mx-auto mt-16 flex max-w-md flex-col items-center gap-4 py-12 text-center">
      <p className="font-display text-5xl font-semibold text-leaf">404</p>
      <p className="text-fg-muted">Esta página não existe.</p>
      <Link to="/" className="text-sm text-sage underline-offset-4 hover:underline">
        Voltar ao início
      </Link>
    </Card>
  );
}
