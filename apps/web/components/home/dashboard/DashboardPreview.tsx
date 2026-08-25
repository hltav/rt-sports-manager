'use client';

import { useEffect, useMemo, useState } from 'react';
import { Box, Grid, Stack } from '@mui/material';
import CrisisAlertIcon from '@mui/icons-material/CrisisAlert';
import TrendingUpIcon from '@mui/icons-material/TrendingUp';
import { glassPanel, gold } from '../../theme';
import { BetRow } from './BetRow';
import { MiniStat } from './MiniStat';
import { PerformanceChart } from './PerformanceChart';

const equityCurve = [
  38, 43, 41, 48, 54, 58, 63, 66, 71, 74, 78, 81, 84, 87, 90, 92, 94, 96,
];
const visibleBars = 9;
const maxStep = equityCurve.length - visibleBars;

const greenBets = [
  {
    title: 'Arsenal vs Chelsea - Over 2.5',
    detail: 'Odd: 1.85 - Stake: R$ 150,00',
    result: '+R$ 127,50',
    status: 'Green',
    sport: 'soccer' as const,
  },
  {
    title: 'Real Madrid vs Barcelona - Ambas Marcam',
    detail: 'Odd: 1.72 - Stake: R$ 120,00',
    result: '+R$ 86,40',
    status: 'Green',
    sport: 'soccer' as const,
  },
  {
    title: 'Lakers vs Celtics - Over 224.5',
    detail: 'Odd: 1.91 - Stake: R$ 130,00',
    result: '+R$ 118,30',
    status: 'Green',
    sport: 'basketball' as const,
  },
  {
    title: 'PSG vs Monaco - PSG vence',
    detail: 'Odd: 1.68 - Stake: R$ 180,00',
    result: '+R$ 122,40',
    status: 'Green',
    sport: 'soccer' as const,
  },
];

export function DashboardPreview() {
  const [step, setStep] = useState(0);

  useEffect(() => {
    const interval = window.setInterval(() => {
      setStep((current) => (current >= maxStep ? 0 : current + 1));
    }, 1400);

    return () => window.clearInterval(interval);
  }, []);

  const snapshot = useMemo(() => {
    const bars = equityCurve.slice(step, step + visibleBars);
    const progress = step / maxStep;

    return {
      bars,
      profit: 2840 + progress * 2440,
      roi: 11.8 + progress * 7.6,
      winRate: 61.4 + progress * 7.2,
      entries: 286 + step * 7,
      label: `Dia ${21 + step}-${29 + step}`,
      bet: greenBets[step % greenBets.length],
    };
  }, [step]);

  return (
    <Box
      sx={{
        position: 'relative',
        width: '100%',
        maxWidth: { xs: 420, sm: 460, lg: 430 },
      }}
    >
      <Box
        sx={{
          position: 'absolute',
          inset: -3,
          background: 'linear-gradient(90deg, #EAB308, #D97706)',
          borderRadius: 2.5,
          filter: 'blur(22px)',
          opacity: 0.28,
        }}
      />
      <Box
        sx={{
          ...glassPanel,
          position: 'relative',
          borderRadius: 2,
          p: { xs: 1.8, sm: 2 },
          boxShadow: '0 24px 80px rgba(0,0,0,0.45)',
        }}
      >
        <Stack
          direction="row"
          justifyContent="space-between"
          alignItems="center"
          sx={{
            pb: 1.5,
            mb: 1.5,
            borderBottom: '1px solid rgba(255,255,255,0.1)',
          }}
        >
          <Stack direction="row" spacing={0.8}>
            {['#EF4444', '#F59E0B', '#10B981'].map((color) => (
              <Box
                key={color}
                sx={{
                  width: 10,
                  height: 10,
                  borderRadius: '50%',
                  bgcolor: color,
                  opacity: 0.85,
                }}
              />
            ))}
          </Stack>
          <Box
            sx={{
              bgcolor: 'rgba(11,15,25,0.8)',
              border: '1px solid rgba(255,255,255,0.05)',
              borderRadius: 1,
              px: 1.4,
              py: 0.5,
              color: '#9CA3AF',
              fontFamily: 'monospace',
              fontSize: { xs: 10, sm: 11 },
            }}
          >
            rt-sports.app/dashboard
          </Box>
        </Stack>
        <Grid container spacing={1.2}>
          <Grid size={6}>
            <MiniStat
              label="ROI Atual"
              value={`+${snapshot.roi.toFixed(1)}%`}
              detail={`+${(snapshot.roi - 8.6).toFixed(1)}% este mes`}
              color="#34D399"
              icon={<TrendingUpIcon fontSize="small" />}
            />
          </Grid>
          <Grid size={6}>
            <MiniStat
              label="Taxa de Acerto"
              value={`${snapshot.winRate.toFixed(1)}%`}
              detail={`Baseado em ${snapshot.entries} entradas`}
              color="#fff"
              icon={
                <CrisisAlertIcon fontSize="small" sx={{ color: gold[400] }} />
              }
            />
          </Grid>
        </Grid>
        <PerformanceChart
          bars={snapshot.bars}
          profit={snapshot.profit}
          roi={snapshot.roi}
          label={snapshot.label}
        />
        <BetRow {...snapshot.bet} />
      </Box>
    </Box>
  );
}
