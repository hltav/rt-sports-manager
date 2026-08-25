'use client';

import { Alert, Stack, TextField, Typography } from '@mui/material';
import Link from 'next/link';
import { FormEvent, useState } from 'react';
import { forgotPassword } from '../../lib/api/auth';
import { getApiErrorMessage } from '../../lib/api/errors';
import { GoldButton } from '../common/GoldButton';

export function ForgotPasswordForm() {
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setMessage(null);
    setError(null);
    setIsSubmitting(true);

    const data = new FormData(event.currentTarget);

    try {
      const response = await forgotPassword(String(data.get('email') ?? ''));
      setMessage(
        response.message ?? 'Se o e-mail existir, enviaremos as instrucoes.',
      );
    } catch (err) {
      setError(getApiErrorMessage(err));
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <Stack component="form" spacing={2.25} onSubmit={handleSubmit}>
      {message ? <Alert severity="success">{message}</Alert> : null}
      {error ? <Alert severity="error">{error}</Alert> : null}
      <TextField label="E-mail" name="email" type="email" required fullWidth />
      <GoldButton disabled={isSubmitting} type="submit" sx={{ py: 1.3 }}>
        Enviar instrucoes
      </GoldButton>
      <Typography color="#9CA3AF" fontSize={14}>
        Lembrou a senha? <Link href="/login">Entrar</Link>
      </Typography>
    </Stack>
  );
}
