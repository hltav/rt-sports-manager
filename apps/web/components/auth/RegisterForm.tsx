'use client';

import { Alert, Stack, TextField, Typography } from '@mui/material';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { FormEvent, useState } from 'react';
import { register } from '../../lib/api/auth';
import { getApiErrorMessage } from '../../lib/api/errors';
import { GoldButton } from '../common/GoldButton';

export function RegisterForm() {
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    setSuccess(null);
    setIsSubmitting(true);

    const data = new FormData(event.currentTarget);

    try {
      await register({
        firstname: String(data.get('firstname') ?? ''),
        lastname: String(data.get('lastname') ?? ''),
        nickname: String(data.get('nickname') ?? ''),
        email: String(data.get('email') ?? ''),
        password: String(data.get('password') ?? ''),
      });
      setSuccess('Conta criada. Verifique seu e-mail antes de entrar.');
      window.setTimeout(() => router.push('/login'), 1600);
    } catch (err) {
      setError(getApiErrorMessage(err));
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <Stack component="form" spacing={2.25} onSubmit={handleSubmit}>
      {error ? <Alert severity="error">{error}</Alert> : null}
      {success ? <Alert severity="success">{success}</Alert> : null}
      <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2}>
        <TextField label="Nome" name="firstname" required fullWidth />
        <TextField label="Sobrenome" name="lastname" required fullWidth />
      </Stack>
      <TextField label="Apelido" name="nickname" required fullWidth />
      <TextField label="E-mail" name="email" type="email" required fullWidth />
      <TextField
        label="Senha"
        name="password"
        type="password"
        required
        inputProps={{ minLength: 6, maxLength: 50 }}
        fullWidth
      />
      <GoldButton disabled={isSubmitting} type="submit" sx={{ py: 1.3 }}>
        Criar conta
      </GoldButton>
      <Typography color="#9CA3AF" fontSize={14}>
        Ja tem conta? <Link href="/login">Entrar</Link>
      </Typography>
    </Stack>
  );
}
