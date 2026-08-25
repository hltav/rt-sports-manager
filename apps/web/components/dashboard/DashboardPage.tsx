'use client';

import AddIcon from '@mui/icons-material/Add';
import { Box, Button, Grid, Paper, Stack, Typography } from '@mui/material';
import Link from 'next/link';
import { useEffect, useMemo, useState } from 'react';
import { listBets, type Bet } from '../../lib/api/bets';
import {
  getBankrollStats,
  listBankrolls,
  type Bankroll,
  type BankrollStats,
} from '../../lib/api/bankrolls';
import { getApiErrorMessage } from '../../lib/api/errors';
import {
  formatCurrency,
  formatPercent,
  toNumber,
} from '../../lib/format/currency';
import { formatDate } from '../../lib/format/date';
import { useAuth } from '../providers/AuthProvider';
import { EmptyBlock, ErrorBlock, LoadingBlock } from '../common/StateBlock';
import { MetricCard } from '../common/MetricCard';

export function DashboardPage() {
  const { user } = useAuth();
  const [bankrolls, setBankrolls] = useState<Bankroll[]>([]);
  const [bets, setBets] = useState<Bet[]>([]);
  const [stats, setStats] = useState<BankrollStats | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    let active = true;

    async function load() {
      try {
        setIsLoading(true);
        setError(null);
        const [bankrollList, betList] = await Promise.all([
          listBankrolls(),
          listBets(),
        ]);
        if (!active) return;
        setBankrolls(bankrollList);
        setBets(betList);

        if (bankrollList[0]?.id) {
          try {
            const bankrollStats = await getBankrollStats(bankrollList[0].id);
            if (active) setStats(bankrollStats);
          } catch {
            if (active) setStats(null);
          }
        }
      } catch (err) {
        if (active) setError(getApiErrorMessage(err));
      } finally {
        if (active) setIsLoading(false);
      }
    }

    void load();
    return () => {
      active = false;
    };
  }, []);

  const totalBalance = useMemo(
    () =>
      bankrolls.reduce((sum, bankroll) => sum + toNumber(bankroll.balance), 0),
    [bankrolls],
  );
  const latestBets = bets.slice(0, 5);

  if (isLoading) return <LoadingBlock label="Carregando dashboard..." />;
  if (error) return <ErrorBlock message={error} />;

  return (
    <Stack spacing={3}>
      <Stack
        direction={{ xs: 'column', sm: 'row' }}
        justifyContent="space-between"
        spacing={2}
      >
        <Box>
          <Typography component="h1" variant="h4" fontWeight={900}>
            Dashboard
          </Typography>
          <Typography color="text.secondary">{user?.email}</Typography>
        </Box>
        <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1}>
          <Button component={Link} href="/bankrolls" variant="outlined">
            Gerenciar bancas
          </Button>
          <Button
            component={Link}
            href="/events/new"
            startIcon={<AddIcon />}
            variant="contained"
          >
            Novo evento
          </Button>
        </Stack>
      </Stack>

      <Grid container spacing={2}>
        <Grid size={{ xs: 12, sm: 6, md: 3 }}>
          <MetricCard
            label="Saldo total"
            value={formatCurrency(totalBalance)}
            helper={`${bankrolls.length} banca(s)`}
          />
        </Grid>
        <Grid size={{ xs: 12, sm: 6, md: 3 }}>
          <MetricCard
            label="Apostas"
            value={bets.length}
            helper="Eventos registrados"
          />
        </Grid>
        <Grid size={{ xs: 12, sm: 6, md: 3 }}>
          <MetricCard
            label="ROI da banca principal"
            value={stats?.roi !== undefined ? formatPercent(stats.roi) : '-'}
          />
        </Grid>
        <Grid size={{ xs: 12, sm: 6, md: 3 }}>
          <MetricCard
            label="Win rate"
            value={
              stats?.winRate !== undefined ? formatPercent(stats.winRate) : '-'
            }
          />
        </Grid>
      </Grid>

      <Grid container spacing={2}>
        <Grid size={{ xs: 12, lg: 5 }}>
          <Paper sx={{ p: 2, borderRadius: 2 }}>
            <Stack
              direction="row"
              justifyContent="space-between"
              alignItems="center"
              spacing={2}
            >
              <Typography variant="h6" fontWeight={900}>
                Bankrolls
              </Typography>
              <Button component={Link} href="/bankrolls" size="small">
                Ver todas
              </Button>
            </Stack>
            {bankrolls.length === 0 ? (
              <EmptyBlock
                title="Nenhuma banca criada"
                action="Crie uma banca para comecar a registrar eventos."
              />
            ) : (
              <Stack spacing={1.25} sx={{ mt: 2 }}>
                {bankrolls.slice(0, 4).map((bankroll) => (
                  <Paper key={bankroll.id} variant="outlined" sx={{ p: 1.5 }}>
                    <Stack
                      direction={{ xs: 'column', sm: 'row' }}
                      justifyContent="space-between"
                      spacing={1}
                    >
                      <Box>
                        <Typography fontWeight={800}>
                          {bankroll.name}
                        </Typography>
                        <Typography color="text.secondary" fontSize={13}>
                          {bankroll.bookmaker || 'Sem bookmaker'}
                        </Typography>
                      </Box>
                      <Typography fontWeight={900}>
                        {formatCurrency(bankroll.balance)}
                      </Typography>
                    </Stack>
                  </Paper>
                ))}
              </Stack>
            )}
          </Paper>
        </Grid>
        <Grid size={{ xs: 12, lg: 7 }}>
          <Paper sx={{ p: 2, borderRadius: 2 }}>
            <Stack
              direction="row"
              justifyContent="space-between"
              alignItems="center"
              spacing={2}
            >
              <Typography variant="h6" fontWeight={900}>
                Ultimos eventos
              </Typography>
              <Button component={Link} href="/events" size="small">
                Ver todos
              </Button>
            </Stack>
            {latestBets.length === 0 ? (
              <EmptyBlock
                title="Nenhum evento registrado"
                action="Cadastre uma aposta usando uma partida existente."
              />
            ) : (
              <Stack spacing={1.25} sx={{ mt: 2 }}>
                {latestBets.map((bet) => (
                  <Paper key={bet.id} variant="outlined" sx={{ p: 1.5 }}>
                    <Stack
                      direction={{ xs: 'column', md: 'row' }}
                      justifyContent="space-between"
                      spacing={1.5}
                    >
                      <Box sx={{ minWidth: 0 }}>
                        <Typography
                          fontWeight={800}
                          sx={{ wordBreak: 'break-word' }}
                        >
                          {bet.eventDescription || `Evento #${bet.id}`}
                        </Typography>
                        <Typography color="text.secondary" fontSize={13}>
                          {bet.market} - {bet.selection} -{' '}
                          {formatDate(bet.eventDate || bet.createdAt)}
                        </Typography>
                      </Box>
                      <Stack direction="row" spacing={2} flexWrap="wrap">
                        <Typography>{formatCurrency(bet.stake)}</Typography>
                        <Typography fontWeight={900}>
                          @ {toNumber(bet.odd).toFixed(2)}
                        </Typography>
                        <Typography color="text.secondary">
                          {bet.result || 'pending'}
                        </Typography>
                      </Stack>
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
