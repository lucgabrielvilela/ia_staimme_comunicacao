import '@testing-library/jest-dom/vitest';
import { cleanup, configure } from '@testing-library/react';
import { afterEach } from 'vitest';

// As páginas carregam sob demanda; a primeira importação no jsdom pode passar de 1s.
configure({ asyncUtilTimeout: 3000 });

afterEach(() => cleanup());
