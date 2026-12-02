import '@testing-library/jest-dom/vitest';
import { afterEach } from 'vitest';
import { cleanup } from '@testing-library/svelte';
afterEach(cleanup);

import { configureIcons } from '../src/lib/components/content/icon-registry';
import { icons } from '../src/docs/lucide-icons';
configureIcons(icons);
