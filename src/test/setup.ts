/**
 * Vitest global test setup
 */

import { vi } from 'vitest';

// Mock chrome API
global.chrome = {
  runtime: {
    id: 'test-extension-id',
  },
} as typeof chrome;

// Mock window.scrollTo for tests
global.scrollTo = vi.fn();

// Mock requestAnimationFrame
global.requestAnimationFrame = vi.fn((cb) => {
  cb(0);
  return 0;
});
