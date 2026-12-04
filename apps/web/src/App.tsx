import { useEffect, useState } from 'react';
import { COURSES } from '@staimme/shared';

type ApiStatus = 'carregando' | 'online' | 'offline';

export function App() {
  const [apiStatus, setApiStatus] = useState<ApiStatus>('carregando');

  useEffect(() => {
    fetch('/api/health')
      .then((res) => setApiStatus(res.ok ? 'online' : 'offline'))
      .catch(() => setApiStatus('offline'));
  }, []);

  return (
    <main>
      <h1>StAimme</h1>
      <p>Plataforma de comunicação acadêmica — IFPE Campus Garanhuns</p>
      <p>API: {apiStatus}</p>
      <ul>
        {Object.values(COURSES).map((course) => (
          <li key={course.code}>
            {course.label} — {course.periods} períodos
          </li>
        ))}
      </ul>
    </main>
  );
}
