'use client';

import type { ReactNode } from 'react';
import { AuthProvider } from './AuthProvider';
import { WebThemeProvider } from './WebThemeProvider';

export function AppProviders({ children }: { children: ReactNode }) {
  return (
    <WebThemeProvider>
      <AuthProvider>{children}</AuthProvider>
    </WebThemeProvider>
  );
}
