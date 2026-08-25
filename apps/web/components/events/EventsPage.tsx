'use client';

import AddIcon from '@mui/icons-material/Add';
import DeleteOutlineIcon from '@mui/icons-material/DeleteOutline';
import VisibilityOutlinedIcon from '@mui/icons-material/VisibilityOutlined';
import {
  Alert,
  Box,
  Button,
  Grid,
  IconButton,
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
  listBetsWithFilters,
  voidBet,
  type Bet,
} from '../../lib/api/bets';
import { listBankrolls, type Bankroll } from '../../lib/api/bankrolls';
import { getApiErrorMessage } from '../../lib/api/errors';
import { formatCurrency, toNumber } from '../../lib/format/currency';
import { formatDate } from '../../lib/format/date';
import { EmptyBlock, ErrorBlock, LoadingBlock } from '../common/StateBlock';

const resultOptions = [
  '',
  'pending',
  'win',
  'lose',
  'draw',
  'cashout',
  'returned',
  'void',
  'half_win',
  'half_lose',
];

export function EventsPage() {
  const [bets, setBets] = useState<Bet[]>([]);
  const [bankrolls, setBankrolls] = useState<Bankroll[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  async function load(
    filters: { bankrollId?: number; result?: string; sport?: string } = {},
  ) {
    const [betList, bankrollList] = await Promise.all([
      listBetsWithFilters(filters),
      listBankrolls(),
    ]);
    setBets(betList);
    setBankrolls(bankrollList);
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
  }, []);

  async function handleFilter(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    const data = new FormData(event.currentTarget);
    try {
      await load({
        bankrollId: Number(data.get('bankrollId')) || undefined,
        result: String(data.get('result') ?? '') || undefined,
        sport: String(data.get('sport') ?? '') || undefined,
      });
    } catch (err) {
      setError(getApiErrorMessage(err));
    }
  }

  async function handleDelete(id: number) {
    if (!window.confirm('Excluir este evento?')) return;
    setError(null);
    setMessage(null);
    try {
      await deleteBet(id);
      setMessage('Evento excluido.');
      await load();
    } catch (err) {
      setError(getApiErrorMessage(err));
    }
  }

  async function handleVoid(id: number) {
    setError(null);
    setMessage(null);
    try {
      await voidBet(id, 'Void solicitado pelo usuario');
      setMessage('Evento marcado como void.');
      await load();
    } catch (err) {
      setError(getApiErrorMessage(err));
    }
  }

  if (isLoading) return <LoadingBlock label="Carregando eventos..." />;
  if (error && bets.length === 0) return <ErrorBlock message={error} />;

  return (
    <Stack spacing={3}>
      <Stack
        direction={{ xs: 'column', sm: 'row' }}
        justifyContent="space-between"
        spacing={2}
      >
        <Box>
          <Typography component="h1" variant="h4" fontWeight={900}>
            Eventos
          </Typography>
          <Typography color="text.secondary">
            Apostas e eventos registrados na sua conta.
          </Typography>
        </Box>
        <Button
          component={Link}
          href="/events/new"
          startIcon={<AddIcon />}
          variant="contained"
        >
          Novo evento
        </Button>
      </Stack>
      {message ? <Alert severity="success">{message}</Alert> : null}
      {error ? <Alert severity="error">{error}</Alert> : null}

      <Paper
        component="form"
        onSubmit={handleFilter}
        sx={{ p: 2, borderRadius: 2 }}
      >
        <Grid container spacing={2} alignItems="center">
          <Grid size={{ xs: 12, md: 4 }}>
            <TextField
              select
              name="bankrollId"
              label="Banca"
              defaultValue=""
              fullWidth
            >
              <MenuItem value="">Todas</MenuItem>
              {bankrolls.map((bankroll) => (
                <MenuItem key={bankroll.id} value={bankroll.id}>
                  {bankroll.name}
                </MenuItem>
              ))}
            </TextField>
          </Grid>
          <Grid size={{ xs: 12, sm: 6, md: 3 }}>
            <TextField
              select
              name="result"
              label="Resultado"
              defaultValue=""
              fullWidth
            >
              {resultOptions.map((result) => (
                <MenuItem key={result || 'all'} value={result}>
                  {result || 'Todos'}
                </MenuItem>
              ))}
            </TextField>
          </Grid>
          <Grid size={{ xs: 12, sm: 6, md: 3 }}>
            <TextField name="sport" label="Esporte" fullWidth />
          </Grid>
          <Grid size={{ xs: 12, md: 2 }}>
            <Button type="submit" variant="outlined" fullWidth>
              Filtrar
            </Button>
          </Grid>
        </Grid>
      </Paper>

      {bets.length === 0 ? (
        <EmptyBlock
          title="Nenhum evento encontrado"
          action="Cadastre uma aposta usando uma partida existente."
        />
      ) : (
        <Stack spacing={1.25}>
          {bets.map((bet) => (
            <Paper key={bet.id} sx={{ p: 2, borderRadius: 2 }}>
              <Stack
                direction={{ xs: 'column', lg: 'row' }}
                justifyContent="space-between"
                spacing={2}
              >
                <Box sx={{ minWidth: 0 }}>
                  <Typography fontWeight={900} sx={{ wordBreak: 'break-word' }}>
                    {bet.eventDescription || `Evento #${bet.id}`}
                  </Typography>
                  <Typography color="text.secondary" fontSize={13}>
                    {bet.league || '-'} - {bet.market || '-'} -{' '}
                    {bet.selection || '-'}
                  </Typography>
                  <Typography color="text.secondary" fontSize={13}>
                    {formatDate(bet.eventDate || bet.createdAt)}
                  </Typography>
                </Box>
                <Stack
                  direction="row"
                  spacing={{ xs: 1.5, sm: 2 }}
                  flexWrap="wrap"
                  alignItems="center"
                >
                  <Typography>{formatCurrency(bet.stake)}</Typography>
                  <Typography fontWeight={900}>
                    @ {toNumber(bet.odd).toFixed(2)}
                  </Typography>
                  <Typography color="text.secondary">
                    {bet.result || 'pending'}
                  </Typography>
                  <IconButton
                    component={Link}
                    href={`/events/${bet.id}`}
                    aria-label="Detalhes"
                  >
                    <VisibilityOutlinedIcon />
                  </IconButton>
                  <Button size="small" onClick={() => handleVoid(bet.id)}>
                    Void
                  </Button>
                  <IconButton
                    aria-label="Excluir"
                    onClick={() => handleDelete(bet.id)}
                  >
                    <DeleteOutlineIcon />
                  </IconButton>
                </Stack>
              </Stack>
            </Paper>
          ))}
        </Stack>
      )}
    </Stack>
  );
}
