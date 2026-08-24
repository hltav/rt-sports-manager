"use client";

import { Alert, Box, Button, Paper, Stack, TextField, Typography } from "@mui/material";
import { useRouter } from "next/navigation";
import { FormEvent, useEffect, useState } from "react";

import { useAuth } from "../providers/AuthProvider";
import { hasAdminAccess } from "../../lib/auth/types";

export function LoginForm() {
  const router = useRouter();
  const { error, isAuthenticated, isLoading, login, role, clearError } = useAuth();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [accessDenied, setAccessDenied] = useState(false);

  useEffect(() => {
    if (isAuthenticated && hasAdminAccess(role)) {
      router.replace("/");
    }
  }, [isAuthenticated, role, router]);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setAccessDenied(false);
    clearError();

    try {
      await login({ email, password });
    } catch {
      return;
    }
  }

  useEffect(() => {
    if (isAuthenticated && role && !hasAdminAccess(role)) {
      setAccessDenied(true);
    }
  }, [isAuthenticated, role]);

  return (
    <Box className="login-page">
      <Paper className="login-panel" variant="outlined">
        <Stack spacing={3}>
          <Box>
            <Typography color="secondary" fontSize={12} fontWeight={800} textTransform="uppercase">
              RT Sports Manager
            </Typography>
            <Typography component="h1" variant="h4" fontWeight={800}>
              Acesso administrativo
            </Typography>
          </Box>

          {error && <Alert severity="error">{error}</Alert>}
          {accessDenied && (
            <Alert severity="warning">
              Esta conta nao possui uma role administrativa para acessar este painel.
            </Alert>
          )}

          <Box component="form" onSubmit={handleSubmit}>
            <Stack spacing={2.5}>
              <TextField
                autoComplete="email"
                label="Email"
                name="email"
                onChange={(event) => setEmail(event.target.value)}
                required
                type="email"
                value={email}
              />
              <TextField
                autoComplete="current-password"
                label="Senha"
                name="password"
                onChange={(event) => setPassword(event.target.value)}
                required
                type="password"
                value={password}
              />
              <Button disabled={isLoading} size="large" type="submit" variant="contained">
                {isLoading ? "Entrando..." : "Entrar"}
              </Button>
            </Stack>
          </Box>
        </Stack>
      </Paper>
    </Box>
  );
}
