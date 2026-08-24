"use client";

import type { ReactNode } from "react";

import { AuthProvider } from "./AuthProvider";
import { AdminThemeProvider } from "./ThemeProvider";

export function AppProviders({ children }: { children: ReactNode }) {
  return (
    <AdminThemeProvider>
      <AuthProvider>{children}</AuthProvider>
    </AdminThemeProvider>
  );
}
