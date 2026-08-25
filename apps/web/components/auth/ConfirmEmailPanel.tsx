'use client';

import { Alert, Button, Stack, TextField } from '@mui/material';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { FormEvent, useEffect, useState } from 'react';
import { confirmEmail, resendConfirmation } from '../../lib/api/auth';
import { getApiErrorMessage } from '../../lib/api/errors';
import { GoldButton } from '../common/GoldButton';

export function ConfirmEmailPanel() {
  const token = useSearchParams().get('token') ?? '';
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (!token) {
      return;
    }

    let active = true;
    setIsSubmitting(true);
    confirmEmail(token)
      .then((response) => {
        if (active) setMessage(response.message ?? 'E-mail confirmado.');
      })
      .catch((err) => {
        if (active) setError(getApiErrorMessage(err));
      })
      .finally(() => {
        if (active) setIsSubmitting(false);
      });

    return () => {
      active = false;
    };
  }, [token]);

  async function handleResend(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setMessage(null);
    setError(null);
    setIsSubmitting(true);

    const data = new FormData(event.currentTarget);

    try {
      const response = await resendConfirmation(
        String(data.get('email') ?? ''),
      );
      setMessage(response.message ?? 'Novo link enviado.');
    } catch (err) {
      setError(getApiErrorMessage(err));
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <Stack spacing={2.25}>
      {isSubmitting ? (
        <Alert severity="info">Processando solicitacao...</Alert>
      ) : null}
      {message ? <Alert severity="success">{message}</Alert> : null}
      {error ? <Alert severity="error">{error}</Alert> : null}
      {!token ? (
        <Stack component="form" spacing={2} onSubmit={handleResend}>
          <TextField
            label="E-mail"
            name="email"
            type="email"
            required
            fullWidth
          />
          <GoldButton disabled={isSubmitting} type="submit" sx={{ py: 1.3 }}>
            Reenviar confirmacao
          </GoldButton>
        </Stack>
      ) : null}
      <Button component={Link} href="/login" sx={{ alignSelf: 'flex-start' }}>
        Ir para login
      </Button>
    </Stack>
  );
}
