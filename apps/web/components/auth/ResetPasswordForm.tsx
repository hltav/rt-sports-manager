'use client';

import { Alert, Stack, TextField, Typography } from '@mui/material';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { FormEvent, useState } from 'react';
import { resetPassword } from '../../lib/api/auth';
import { getApiErrorMessage } from '../../lib/api/errors';
import { GoldButton } from '../common/GoldButton';

export function ResetPasswordForm() {
  const token = useSearchParams().get('token') ?? '';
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
      await resetPassword(token, String(data.get('password') ?? ''));
      setMessage('Senha redefinida. Voce ja pode entrar.');
    } catch (err) {
      setError(getApiErrorMessage(err));
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <Stack component="form" spacing={2.25} onSubmit={handleSubmit}>
      {!token ? (
        <Alert severity="warning">Token ausente no link de redefinicao.</Alert>
      ) : null}
      {message ? <Alert severity="success">{message}</Alert> : null}
      {error ? <Alert severity="error">{error}</Alert> : null}
      <TextField
        label="Nova senha"
        name="password"
        type="password"
        required
        inputProps={{ minLength: 6, maxLength: 50 }}
        fullWidth
      />
      <GoldButton
        disabled={isSubmitting || !token}
        type="submit"
        sx={{ py: 1.3 }}
      >
        Redefinir senha
      </GoldButton>
      <Typography color="#9CA3AF" fontSize={14}>
        Voltar para <Link href="/login">login</Link>
      </Typography>
    </Stack>
  );
}
