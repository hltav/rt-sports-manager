import { Box, Container, Grid } from '@mui/material';
import { SectionTitle } from '../common/SectionTitle';
import { glassPanel, gold } from '../theme';
import { formatMoney } from '../utils/format';
import { ResultCard } from './simulator/ResultCard';
import { SimInput } from './simulator/SimInput';

type SimulatorState = {
  bankroll: number;
  entries: number;
  winRate: number;
};

export function SimulatorSection({
  sim,
  setSim,
  simulation,
}: {
  sim: SimulatorState;
  setSim: React.Dispatch<React.SetStateAction<SimulatorState>>;
  simulation: { estimatedRoi: number; profit: number; finalBankroll: number };
}) {
  return (
    <Box
      component="section"
      id="simulador"
      sx={{
        py: 12,
        bgcolor: 'rgba(17,24,39,0.4)',
        borderTop: '1px solid rgba(255,255,255,0.05)',
        borderBottom: '1px solid rgba(255,255,255,0.05)',
      }}
    >
      <Container maxWidth="lg">
        <SectionTitle
          eyebrow="Simulador Interativo"
          title="Calcule o potencial de crescimento da sua banca"
          text="Demo conceitual da futura ferramenta de simulacao do dashboard."
        />
        <Box
          sx={{
            ...glassPanel,
            maxWidth: 900,
            mx: 'auto',
            borderRadius: 2,
            p: { xs: 3, sm: 4 },
          }}
        >
          <Grid container spacing={3} sx={{ mb: 3 }}>
            <SimInput
              label="Banca Inicial (R$)"
              value={sim.bankroll}
              onChange={(value) =>
                setSim((current) => ({ ...current, bankroll: value }))
              }
            />
            <SimInput
              label="Media de Entradas / Mes"
              value={sim.entries}
              onChange={(value) =>
                setSim((current) => ({ ...current, entries: value }))
              }
            />
            <SimInput
              label="Taxa de Acerto Media (%)"
              value={sim.winRate}
              onChange={(value) =>
                setSim((current) => ({ ...current, winRate: value }))
              }
            />
          </Grid>
          <Grid
            container
            spacing={2}
            sx={{ pt: 3, borderTop: '1px solid rgba(255,255,255,0.1)' }}
          >
            <ResultCard
              label="Lucro Estimado (30 dias)"
              value={`${simulation.profit >= 0 ? '+' : '-'}${formatMoney(Math.abs(simulation.profit))}`}
              color="#34D399"
            />
            <ResultCard
              label="ROI Projetado"
              value={`${simulation.estimatedRoi >= 0 ? '+' : ''}${simulation.estimatedRoi}%`}
              color={gold[400]}
            />
            <ResultCard
              label="Nova Banca Final"
              value={formatMoney(simulation.finalBankroll)}
              color="#fff"
            />
          </Grid>
        </Box>
      </Container>
    </Box>
  );
}
