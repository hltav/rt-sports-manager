'use client';

import {
  Alert,
  Button,
  Grid,
  MenuItem,
  Paper,
  Stack,
  TextField,
  Typography,
} from '@mui/material';
import Link from 'next/link';
import { FormEvent, useEffect, useState } from 'react';
import {
  deleteBet,
  getBet,
  updateBet,
  voidBet,
  type Bet,
} from '../../lib/api/bets';
import { getApiErrorMessage } from '../../lib/api/errors';
import { formatCurrency, toNumber } from '../../lib/format/currency';
import { formatDate } from '../../lib/format/date';
import { useAuth } from '../providers/AuthProvider';
import { ErrorBlock, LoadingBlock } from '../common/StateBlock';
import { MetricCard } from '../common/MetricCard';

export function EventDetailPage({ betId }: { betId: number }) {
  const { user } = useAuth();
  const [bet, setBet] = useState<Bet | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function load() {
    setBet(await getBet(betId));
  }

  useEffect(() => {
    let active = true;
    setIsLoading(true);
    load()
      .catch((err) => {
        if (active) setError(getApiErrorMessage(err));
      })
      .finally(() => {
        if (active) setIsLoading(false);
      });
    return () => {
      active = false;
    };
  }, [betId]);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!user?.id || !bet) return;
    setIsSubmitting(true);
    setError(null);
    setMessage(null);
    const data = new FormData(event.currentTarget);
    try {
      await updateBet({
        id: bet.id,
        userId: user.id,
        market: String(data.get('market') ?? ''),
        marketCategory: String(data.get('marketCategory') ?? ''),
        selection: String(data.get('selection') ?? ''),
        odd: Number(data.get('odd') ?? 0),
        stake: Number(data.get('stake') ?? 0),
        unitValue: Number(data.get('unitValue') ?? 0),
        result: String(data.get('result') ?? '') || undefined,
        notes: String(data.get('notes') ?? ''),
      });
      setMessage('Evento atualizado.');
      await load();
    } catch (err) {
      setError(getApiErrorMessage(err));
    } finally {
      setIsSubmitting(false);
    }
  }

  async function handleDelete() {
    if (!window.confirm('Excluir este evento?')) return;
    setIsSubmitting(true);
    setError(null);
    try {
      await deleteBet(betId);
      window.location.href = '/events';
    } catch (err) {
      setError(getApiErrorMessage(err));
      setIsSubmitting(false);
    }
  }

  async function handleVoid() {
    setIsSubmitting(true);
    setError(null);
    setMessage(null);
    try {
      await voidBet(betId, 'Void solicitado pelo usuario');
      setMessage('Evento marcado como void.');
      await load();
    } catch (err) {
      setError(getApiErrorMessage(err));
    } finally {
      setIsSubmitting(false);
    }
  }

  if (isLoading) return <LoadingBlock label="Carregando evento..." />;
  if (error && !bet) return <ErrorBlock message={error} />;
  if (!bet) return <ErrorBlock message="Evento nao encontrado." />;

  return (
    <Stack spacing={3}>
      <Stack
        direction={{ xs: 'column', sm: 'row' }}
        justifyContent="space-between"
        spacing={2}
      >
        <div>
          <Typography component="h1" variant="h4" fontWeight={900}>
            {bet.eventDescription || `Evento #${bet.id}`}
          </Typography>
          <Typography color="text.secondary">
            {bet.league || '-'} - {formatDate(bet.eventDate || bet.createdAt)}
          </Typography>
        </div>
        <Button component={Link} href="/events" variant="outlined">
          Voltar
        </Button>
      </Stack>
      {message ? <Alert severity="success">{message}</Alert> : null}
      {error ? <Alert severity="error">{error}</Alert> : null}
      <Grid container spacing={2}>
        <Grid size={{ xs: 12, sm: 6, md: 3 }}>
          <MetricCard label="Stake" value={formatCurrency(bet.stake)} />
        </Grid>
        <Grid size={{ xs: 12, sm: 6, md: 3 }}>
          <MetricCard label="Odd" value={toNumber(bet.odd).toFixed(2)} />
        </Grid>
        <Grid size={{ xs: 12, sm: 6, md: 3 }}>
          <MetricCard
            label="Retorno potencial"
            value={formatCurrency(bet.potentialReturn)}
          />
        </Grid>
        <Grid size={{ xs: 12, sm: 6, md: 3 }}>
          <MetricCard label="Resultado" value={bet.result || 'pending'} />
        </Grid>
      </Grid>
      <Paper
        component="form"
        onSubmit={handleSubmit}
        sx={{ p: 2.5, borderRadius: 2 }}
      >
        <Grid container spacing={2}>
          <Grid size={{ xs: 12, sm: 6, md: 3 }}>
            <TextField
              name="market"
              label="Mercado"
              defaultValue={bet.market ?? ''}
              required
              fullWidth
            />
          </Grid>
          <Grid size={{ xs: 12, sm: 6, md: 3 }}>
            <TextField
              name="marketCategory"
              label="Categoria"
              defaultValue={bet.marketCategory ?? ''}
              required
              fullWidth
            />
          </Grid>
          <Grid size={{ xs: 12, sm: 6, md: 3 }}>
            <TextField
              name="selection"
              label="Selecao"
              defaultValue={bet.selection ?? ''}
              required
              fullWidth
            />
          </Grid>
          <Grid size={{ xs: 12, sm: 6, md: 3 }}>
            <TextField
              select
              name="result"
              label="Resultado"
              defaultValue={bet.result ?? 'pending'}
              fullWidth
            >
              {[
                'pending',
                'win',
                'lose',
                'draw',
                'cashout',
                'returned',
                'void',
                'half_win',
                'half_lose',
              ].map((result) => (
                <MenuItem key={result} value={result}>
                  {result}
                </MenuItem>
              ))}
            </TextField>
          </Grid>
          <Grid size={{ xs: 12, sm: 4 }}>
            <TextField
              name="odd"
              label="Odd"
              type="number"
              inputProps={{ step: '0.01', min: 1.01 }}
              defaultValue={bet.odd ?? ''}
              required
              fullWidth
            />
          </Grid>
          <Grid size={{ xs: 12, sm: 4 }}>
            <TextField
              name="stake"
              label="Stake"
              type="number"
              inputProps={{ step: '0.01', min: 0.01 }}
              defaultValue={bet.stake ?? ''}
              required
              fullWidth
            />
          </Grid>
          <Grid size={{ xs: 12, sm: 4 }}>
            <TextField
              name="unitValue"
              label="Valor unidade"
              type="number"
              inputProps={{ step: '0.01', min: 0.01 }}
              defaultValue={bet.unitValue ?? ''}
              required
              fullWidth
            />
          </Grid>
          <Grid size={{ xs: 12 }}>
            <TextField
              name="notes"
              label="Notas"
              defaultValue={bet.notes ?? ''}
              multiline
              minRows={3}
              fullWidth
            />
          </Grid>
          <Grid size={{ xs: 12 }}>
            <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1}>
              <Button type="submit" variant="contained" disabled={isSubmitting}>
                Salvar alteracoes
              </Button>
              <Button
                type="button"
                onClick={handleVoid}
                disabled={isSubmitting}
              >
                Marcar void
              </Button>
              <Button
                type="button"
                color="error"
                onClick={handleDelete}
                disabled={isSubmitting}
              >
                Excluir
              </Button>
            </Stack>
          </Grid>
        </Grid>
      </Paper>
    </Stack>
  );
}
