'use client';

import { Alert, Button, Stack, TextField, Typography } from '@mui/material';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { FormEvent, useState } from 'react';
import { GoldButton } from '../common/GoldButton';
import { useAuth } from '../providers/AuthProvider';
import { getApiErrorMessage } from '../../lib/api/errors';

export function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { login, isLoading } = useAuth();
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);

    const data = new FormData(event.currentTarget);

    try {
      await login({
        email: String(data.get('email') ?? ''),
        password: String(data.get('password') ?? ''),
      });
      router.replace(searchParams.get('next') || '/dashboard');
    } catch (err) {
      setError(getApiErrorMessage(err));
    }
  }

  return (
    <Stack component="form" spacing={2.25} onSubmit={handleSubmit}>
      {error ? <Alert severity="error">{error}</Alert> : null}
      <TextField label="E-mail" name="email" type="email" required fullWidth />
      <TextField
        label="Senha"
        name="password"
        type="password"
        required
        fullWidth
      />
      <GoldButton disabled={isLoading} type="submit" sx={{ py: 1.3 }}>
        Entrar
      </GoldButton>
      <Stack
        direction={{ xs: 'column', sm: 'row' }}
        spacing={1}
        justifyContent="space-between"
      >
        <Button
          component={Link}
          href="/forgot-password"
          sx={{ alignSelf: 'flex-start' }}
        >
          Esqueci minha senha
        </Button>
        <Typography color="#9CA3AF" fontSize={14}>
          Novo por aqui? <Link href="/register">Criar conta</Link>
        </Typography>
      </Stack>
    </Stack>
  );
}
