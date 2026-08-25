'use client';

import {
  Alert,
  Box,
  Button,
  Grid,
  MenuItem,
  Paper,
  Stack,
  TextField,
  Typography,
} from '@mui/material';
import Link from 'next/link';
import { FormEvent, useEffect, useMemo, useState } from 'react';
import {
  achieveGoal,
  createGoal,
  createOperation,
  deleteGoal,
  deleteOperation,
  getBankroll,
  getBankrollHistory,
  getBankrollStats,
  listBankrolls,
  listGoals,
  listOperations,
  type Bankroll,
  type BankrollGoal,
  type BankrollHistory,
  type BankrollOperation,
  type BankrollStats,
} from '../../lib/api/bankrolls';
import { getApiErrorMessage } from '../../lib/api/errors';
import { formatCurrency, formatPercent } from '../../lib/format/currency';
import { formatDate } from '../../lib/format/date';
import { MetricCard } from '../common/MetricCard';
import { EmptyBlock, ErrorBlock, LoadingBlock } from '../common/StateBlock';

export function BankrollDetailPage({ bankrollId }: { bankrollId: number }) {
  const [bankroll, setBankroll] = useState<Bankroll | null>(null);
  const [history, setHistory] = useState<BankrollHistory[]>([]);
  const [operations, setOperations] = useState<BankrollOperation[]>([]);
  const [goals, setGoals] = useState<BankrollGoal[]>([]);
  const [stats, setStats] = useState<BankrollStats | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function load() {
    const [bankrollList, historyList, operationList, goalList, statsResult] =
      await Promise.all([
        listBankrolls(),
        getBankrollHistory(bankrollId).catch(() => []),
        listOperations(bankrollId).catch(() => []),
        listGoals(bankrollId).catch(() => []),
        getBankrollStats(bankrollId).catch(() => null),
      ]);
    const fallback =
      bankrollList.find((item) => item.id === bankrollId) ?? null;
    setBankroll(fallback);
    setHistory(historyList);
    setOperations(operationList);
    setGoals(goalList);
    setStats(statsResult);

    try {
      setBankroll(await getBankroll(bankrollId));
    } catch {
      setBankroll(fallback);
    }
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
  }, [bankrollId]);

  const sortedHistory = useMemo(() => history.slice(0, 10), [history]);

  async function submitOperation(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setIsSubmitting(true);
    setError(null);
    setMessage(null);
    const data = new FormData(event.currentTarget);
    try {
      await createOperation(bankrollId, {
        type: String(data.get('type') ?? 'DEPOSIT'),
        amount: Number(data.get('amount') ?? 0),
        description: String(data.get('description') ?? ''),
      });
      event.currentTarget.reset();
      setMessage('Operacao criada.');
      await load();
    } catch (err) {
      setError(getApiErrorMessage(err));
    } finally {
      setIsSubmitting(false);
    }
  }

  async function submitGoal(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setIsSubmitting(true);
    setError(null);
    setMessage(null);
    const data = new FormData(event.currentTarget);
    try {
      await createGoal(bankrollId, {
        description: String(data.get('description') ?? ''),
        targetProfit: Number(data.get('targetProfit') ?? 0),
        period: String(data.get('period') ?? '') || undefined,
        deadline: String(data.get('deadline') ?? '') || undefined,
      });
      event.currentTarget.reset();
      setMessage('Meta criada.');
      await load();
    } catch (err) {
      setError(getApiErrorMessage(err));
    } finally {
      setIsSubmitting(false);
    }
  }

  if (isLoading) return <LoadingBlock label="Carregando banca..." />;
  if (error && !bankroll) return <ErrorBlock message={error} />;
  if (!bankroll)
    return (
      <EmptyBlock
        title="Banca nao encontrada"
        action="Volte para a listagem de bankrolls."
      />
    );

  return (
    <Stack spacing={3}>
      <Stack
        direction={{ xs: 'column', sm: 'row' }}
        justifyContent="space-between"
        spacing={2}
      >
        <Box>
          <Typography component="h1" variant="h4" fontWeight={900}>
            {bankroll.name}
          </Typography>
          <Typography color="text.secondary">
            {bankroll.bookmaker || 'Sem bookmaker'}
          </Typography>
        </Box>
        <Button component={Link} href="/bankrolls" variant="outlined">
          Voltar
        </Button>
      </Stack>
      {message ? <Alert severity="success">{message}</Alert> : null}
      {error ? <Alert severity="error">{error}</Alert> : null}

      <Grid container spacing={2}>
        <Grid size={{ xs: 12, sm: 6, md: 3 }}>
          <MetricCard label="Saldo" value={formatCurrency(bankroll.balance)} />
        </Grid>
        <Grid size={{ xs: 12, sm: 6, md: 3 }}>
          <MetricCard
            label="Unidade"
            value={formatCurrency(bankroll.unidValue ?? bankroll.unitValue)}
          />
        </Grid>
        <Grid size={{ xs: 12, sm: 6, md: 3 }}>
          <MetricCard
            label="Lucro total"
            value={
              stats?.totalProfit !== undefined
                ? formatCurrency(stats.totalProfit)
                : '-'
            }
          />
        </Grid>
        <Grid size={{ xs: 12, sm: 6, md: 3 }}>
          <MetricCard
            label="ROI"
            value={stats?.roi !== undefined ? formatPercent(stats.roi) : '-'}
          />
        </Grid>
      </Grid>

      <Grid container spacing={2}>
        <Grid size={{ xs: 12, lg: 6 }}>
          <Paper
            component="form"
            onSubmit={submitOperation}
            sx={{ p: 2, borderRadius: 2 }}
          >
            <Stack spacing={2}>
              <Typography variant="h6" fontWeight={900}>
                Nova operacao
              </Typography>
              <Grid container spacing={2}>
                <Grid size={{ xs: 12, sm: 4 }}>
                  <TextField
                    select
                    name="type"
                    label="Tipo"
                    defaultValue="DEPOSIT"
                    fullWidth
                  >
                    {[
                      'DEPOSIT',
                      'WITHDRAWAL',
                      'STAKE',
                      'BET_PLACED',
                      'BET_WIN',
                      'BET_LOSS',
                      'BET_VOID',
                      'BET_CASHOUT',
                      'UNID_VALUE_CHANGE',
                      'BALANCE_ADJUSTMENT',
                      'BET_BONUS',
                      'TRANSFER',
                    ].map((type) => (
                      <MenuItem key={type} value={type}>
                        {type}
                      </MenuItem>
                    ))}
                  </TextField>
                </Grid>
                <Grid size={{ xs: 12, sm: 4 }}>
                  <TextField
                    name="amount"
                    label="Valor"
                    type="number"
                    inputProps={{ step: '0.01' }}
                    required
                    fullWidth
                  />
                </Grid>
                <Grid size={{ xs: 12, sm: 4 }}>
                  <TextField name="description" label="Descricao" fullWidth />
                </Grid>
              </Grid>
              <Button
                type="submit"
                variant="contained"
                disabled={isSubmitting}
                sx={{ alignSelf: 'flex-start' }}
              >
                Salvar operacao
              </Button>
            </Stack>
          </Paper>
        </Grid>
        <Grid size={{ xs: 12, lg: 6 }}>
          <Paper
            component="form"
            onSubmit={submitGoal}
            sx={{ p: 2, borderRadius: 2 }}
          >
            <Stack spacing={2}>
              <Typography variant="h6" fontWeight={900}>
                Nova meta
              </Typography>
              <Grid container spacing={2}>
                <Grid size={{ xs: 12, sm: 5 }}>
                  <TextField
                    name="description"
                    label="Descricao"
                    required
                    fullWidth
                  />
                </Grid>
                <Grid size={{ xs: 12, sm: 3 }}>
                  <TextField
                    name="targetProfit"
                    label="Lucro alvo"
                    type="number"
                    inputProps={{ step: '0.01' }}
                    required
                    fullWidth
                  />
                </Grid>
                <Grid size={{ xs: 12, sm: 2 }}>
                  <TextField
                    select
                    name="period"
                    label="Periodo"
                    defaultValue=""
                    fullWidth
                  >
                    <MenuItem value="">Livre</MenuItem>
                    {['DAILY', 'WEEKLY', 'MONTHLY', 'YEARLY'].map((period) => (
                      <MenuItem key={period} value={period}>
                        {period}
                      </MenuItem>
                    ))}
                  </TextField>
                </Grid>
                <Grid size={{ xs: 12, sm: 2 }}>
                  <TextField
                    name="deadline"
                    label="Prazo"
                    type="date"
                    InputLabelProps={{ shrink: true }}
                    fullWidth
                  />
                </Grid>
              </Grid>
              <Button
                type="submit"
                variant="contained"
                disabled={isSubmitting}
                sx={{ alignSelf: 'flex-start' }}
              >
                Criar meta
              </Button>
            </Stack>
          </Paper>
        </Grid>
      </Grid>

      <Grid container spacing={2}>
        <Grid size={{ xs: 12, lg: 4 }}>
          <Paper sx={{ p: 2, borderRadius: 2 }}>
            <Typography variant="h6" fontWeight={900}>
              Operacoes
            </Typography>
            {operations.length === 0 ? (
              <EmptyBlock title="Sem operacoes" />
            ) : (
              <Stack spacing={1} sx={{ mt: 2 }}>
                {operations.slice(0, 8).map((operation) => (
                  <Paper key={operation.id} variant="outlined" sx={{ p: 1.25 }}>
                    <Stack
                      direction={{ xs: 'column', sm: 'row' }}
                      justifyContent="space-between"
                      spacing={1}
                    >
                      <Box>
                        <Typography fontWeight={800}>
                          {operation.type}
                        </Typography>
                        <Typography color="text.secondary" fontSize={13}>
                          {operation.description || formatDate(operation.date)}
                        </Typography>
                      </Box>
                      <Stack direction="row" spacing={1} alignItems="center">
                        <Typography fontWeight={900}>
                          {formatCurrency(operation.amount)}
                        </Typography>
                        <Button
                          size="small"
                          color="inherit"
                          onClick={async () => {
                            await deleteOperation(bankrollId, operation.id);
                            await load();
                          }}
                        >
                          Excluir
                        </Button>
                      </Stack>
                    </Stack>
                  </Paper>
                ))}
              </Stack>
            )}
          </Paper>
        </Grid>
        <Grid size={{ xs: 12, lg: 4 }}>
          <Paper sx={{ p: 2, borderRadius: 2 }}>
            <Typography variant="h6" fontWeight={900}>
              Metas
            </Typography>
            {goals.length === 0 ? (
              <EmptyBlock title="Sem metas" />
            ) : (
              <Stack spacing={1} sx={{ mt: 2 }}>
                {goals.slice(0, 8).map((goal) => (
                  <Paper key={goal.id} variant="outlined" sx={{ p: 1.25 }}>
                    <Stack spacing={1}>
                      <Typography fontWeight={800}>
                        {goal.description}
                      </Typography>
                      <Typography color="text.secondary" fontSize={13}>
                        {formatCurrency(goal.currentValue)} /{' '}
                        {formatCurrency(goal.targetProfit)}
                      </Typography>
                      <Stack direction="row" spacing={1} flexWrap="wrap">
                        <Button
                          size="small"
                          onClick={async () => {
                            await achieveGoal(bankrollId, goal.id);
                            await load();
                          }}
                        >
                          Concluir
                        </Button>
                        <Button
                          size="small"
                          color="inherit"
                          onClick={async () => {
                            await deleteGoal(bankrollId, goal.id);
                            await load();
                          }}
                        >
                          Excluir
                        </Button>
                      </Stack>
                    </Stack>
                  </Paper>
                ))}
              </Stack>
            )}
          </Paper>
        </Grid>
        <Grid size={{ xs: 12, lg: 4 }}>
          <Paper sx={{ p: 2, borderRadius: 2 }}>
            <Typography variant="h6" fontWeight={900}>
              Historico
            </Typography>
            {sortedHistory.length === 0 ? (
              <EmptyBlock title="Sem historico" />
            ) : (
              <Stack spacing={1} sx={{ mt: 2 }}>
                {sortedHistory.map((item) => (
                  <Paper key={item.id} variant="outlined" sx={{ p: 1.25 }}>
                    <Stack
                      direction="row"
                      justifyContent="space-between"
                      spacing={1}
                    >
                      <Typography color="text.secondary" fontSize={13}>
                        {formatDate(item.date || item.createdAt)}
                      </Typography>
                      <Typography fontWeight={900}>
                        {formatCurrency(item.balance)}
                      </Typography>
                    </Stack>
                  </Paper>
                ))}
              </Stack>
            )}
          </Paper>
        </Grid>
      </Grid>
    </Stack>
  );
}
