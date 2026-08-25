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
import { useRouter, useSearchParams } from 'next/navigation';
import { FormEvent, useEffect, useMemo, useState } from 'react';
import { createBet } from '../../lib/api/bets';
import { listBankrolls, type Bankroll } from '../../lib/api/bankrolls';
import { getApiErrorMessage } from '../../lib/api/errors';
import { listMatches, type MatchItem } from '../../lib/api/matches';
import { formatDate } from '../../lib/format/date';
import { EmptyBlock, LoadingBlock } from '../common/StateBlock';

function matchLabel(match: MatchItem) {
  return (
    match.eventDescription ||
    [match.homeTeam, match.awayTeam].filter(Boolean).join(' x ') ||
    `Partida #${match.id}`
  );
}

export function EventFormPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const selectedBankroll = Number(searchParams.get('bankrollId')) || '';
  const [bankrolls, setBankrolls] = useState<Bankroll[]>([]);
  const [matches, setMatches] = useState<MatchItem[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    let active = true;
    setIsLoading(true);
    Promise.all([listBankrolls(), listMatches().catch(() => [])])
      .then(([bankrollList, matchList]) => {
        if (!active) return;
        setBankrolls(bankrollList);
        setMatches(Array.isArray(matchList) ? matchList : []);
      })
      .catch((err) => {
        if (active) setError(getApiErrorMessage(err));
      })
      .finally(() => {
        if (active) setIsLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const defaultUnit = useMemo(
    () => bankrolls[0]?.unidValue ?? bankrolls[0]?.unitValue ?? 1,
    [bankrolls],
  );

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setIsSubmitting(true);
    setError(null);
    setMessage(null);
    const data = new FormData(event.currentTarget);
    const odd = Number(data.get('odd') ?? 0);
    const stake = Number(data.get('stake') ?? 0);

    try {
      const created = await createBet({
        bankrollId: Number(data.get('bankrollId')),
        externalMatchId: Number(data.get('externalMatchId')),
        sport: String(data.get('sport') ?? ''),
        league: String(data.get('league') ?? ''),
        eventDescription: String(data.get('eventDescription') ?? ''),
        market: String(data.get('market') ?? ''),
        marketCategory: String(data.get('marketCategory') ?? ''),
        selection: String(data.get('selection') ?? ''),
        odd,
        stake,
        unitValue: Number(data.get('unitValue') ?? defaultUnit),
        potentialReturn: odd * stake,
        eventDate: String(data.get('eventDate') ?? '') || undefined,
        notes: String(data.get('notes') ?? ''),
      });
      setMessage('Evento criado.');
      router.push(`/events/${created.id}`);
    } catch (err) {
      setError(getApiErrorMessage(err));
    } finally {
      setIsSubmitting(false);
    }
  }

  if (isLoading) return <LoadingBlock label="Carregando formulario..." />;

  return (
    <Stack spacing={3}>
      <Stack
        direction={{ xs: 'column', sm: 'row' }}
        justifyContent="space-between"
        spacing={2}
      >
        <div>
          <Typography component="h1" variant="h4" fontWeight={900}>
            Novo evento
          </Typography>
          <Typography color="text.secondary">
            O contrato atual exige uma partida existente.
          </Typography>
        </div>
        <Button component={Link} href="/events" variant="outlined">
          Voltar
        </Button>
      </Stack>
      {message ? <Alert severity="success">{message}</Alert> : null}
      {error ? <Alert severity="error">{error}</Alert> : null}
      {matches.length === 0 ? (
        <Alert severity="warning">
          Nao ha partidas disponiveis em /matches. Sem um externalMatchId
          existente, o backend atual nao aceita cadastro manual puro.
        </Alert>
      ) : null}
      {bankrolls.length === 0 ? (
        <EmptyBlock
          title="Crie uma banca antes de cadastrar eventos"
          action="Eventos precisam estar vinculados a uma bankroll."
        />
      ) : (
        <Paper
          component="form"
          onSubmit={handleSubmit}
          sx={{ p: 2.5, borderRadius: 2 }}
        >
          <Grid container spacing={2}>
            <Grid size={{ xs: 12, md: 4 }}>
              <TextField
                select
                name="bankrollId"
                label="Banca"
                defaultValue={selectedBankroll || bankrolls[0]?.id || ''}
                required
                fullWidth
              >
                {bankrolls.map((bankroll) => (
                  <MenuItem key={bankroll.id} value={bankroll.id}>
                    {bankroll.name}
                  </MenuItem>
                ))}
              </TextField>
            </Grid>
            <Grid size={{ xs: 12, md: 8 }}>
              <TextField
                select
                name="externalMatchId"
                label="Partida existente"
                defaultValue=""
                required
                fullWidth
              >
                {matches.map((match) => (
                  <MenuItem key={match.id} value={match.id}>
                    {matchLabel(match)} -{' '}
                    {formatDate(match.eventDate || match.date)}
                  </MenuItem>
                ))}
              </TextField>
            </Grid>
            <Grid size={{ xs: 12, sm: 6, md: 3 }}>
              <TextField
                name="sport"
                label="Esporte"
                defaultValue="soccer"
                required
                fullWidth
              />
            </Grid>
            <Grid size={{ xs: 12, sm: 6, md: 3 }}>
              <TextField name="league" label="Liga" required fullWidth />
            </Grid>
            <Grid size={{ xs: 12, md: 6 }}>
              <TextField
                name="eventDescription"
                label="Descricao do evento"
                required
                fullWidth
              />
            </Grid>
            <Grid size={{ xs: 12, sm: 6, md: 3 }}>
              <TextField name="market" label="Mercado" required fullWidth />
            </Grid>
            <Grid size={{ xs: 12, sm: 6, md: 3 }}>
              <TextField
                name="marketCategory"
                label="Categoria"
                required
                fullWidth
              />
            </Grid>
            <Grid size={{ xs: 12, sm: 6, md: 3 }}>
              <TextField name="selection" label="Selecao" required fullWidth />
            </Grid>
            <Grid size={{ xs: 12, sm: 6, md: 3 }}>
              <TextField
                name="eventDate"
                label="Data do evento"
                type="datetime-local"
                InputLabelProps={{ shrink: true }}
                fullWidth
              />
            </Grid>
            <Grid size={{ xs: 12, sm: 4 }}>
              <TextField
                name="odd"
                label="Odd"
                type="number"
                inputProps={{ step: '0.01', min: 1.01 }}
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
                defaultValue={defaultUnit}
                required
                fullWidth
              />
            </Grid>
            <Grid size={{ xs: 12 }}>
              <TextField
                name="notes"
                label="Notas"
                multiline
                minRows={3}
                fullWidth
              />
            </Grid>
            <Grid size={{ xs: 12 }}>
              <Button
                type="submit"
                variant="contained"
                disabled={isSubmitting || matches.length === 0}
              >
                Criar evento
              </Button>
            </Grid>
          </Grid>
        </Paper>
      )}
    </Stack>
  );
}
