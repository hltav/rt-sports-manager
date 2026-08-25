import { Box, Stack, Typography } from '@mui/material';
import { glassCard, gold } from '../../theme';

const moneyFormatter = new Intl.NumberFormat('pt-BR', {
  style: 'currency',
  currency: 'BRL',
  minimumFractionDigits: 2,
});

export function PerformanceChart({
  bars,
  profit,
  roi,
  label,
}: {
  bars: number[];
  profit: number;
  roi: number;
  label: string;
}) {
  return (
    <Box
      sx={{
        ...glassCard,
        mt: 1.4,
        borderRadius: 1.3,
        p: { xs: 1.4, sm: 1.6 },
        overflow: 'hidden',
        position: 'relative',
      }}
    >
      <Stack
        direction="row"
        justifyContent="space-between"
        alignItems="flex-start"
        sx={{ mb: 1.2 }}
      >
        <Box>
          <Typography
            sx={{
              color: '#D1D5DB',
              fontSize: { xs: 10.5, sm: 11.5 },
              fontWeight: 800,
            }}
          >
            Desempenho de Banca (30 dias)
          </Typography>
          <Typography
            sx={{ color: '#6B7280', fontSize: { xs: 8.5, sm: 9.5 }, mt: 0.35 }}
          >
            {label} - curva atualizada
          </Typography>
        </Box>
        <Box textAlign="right">
          <Typography
            sx={{
              color: '#34D399',
              fontSize: { xs: 10.5, sm: 11.5 },
              fontWeight: 900,
            }}
          >
            +{moneyFormatter.format(profit)}
          </Typography>
          <Typography
            sx={{
              color: gold[400],
              fontSize: { xs: 8.5, sm: 9.5 },
              fontWeight: 800,
            }}
          >
            ROI +{roi.toFixed(1)}%
          </Typography>
        </Box>
      </Stack>
      <Stack
        direction="row"
        spacing={0.65}
        alignItems="flex-end"
        sx={{ height: { xs: 86, sm: 96, md: 104 }, position: 'relative' }}
      >
        <Box
          sx={{
            position: 'absolute',
            left: 0,
            right: 0,
            top: `${100 - bars.at(-1)!}%`,
            height: 1,
            bgcolor: 'rgba(250,204,21,0.38)',
            transition: 'top 900ms ease',
          }}
        />
        {bars.map((height, index) => (
          <Box
            key={index}
            sx={{
              flex: 1,
              height: `${height}%`,
              minWidth: 0,
              transformOrigin: 'bottom',
              bgcolor: index > 4 ? gold[500] : 'rgba(234,179,8,0.58)',
              borderRadius: '4px 4px 0 0',
              boxShadow: index > 5 ? '0 0 18px rgba(250,204,21,0.24)' : 'none',
              transition:
                'height 900ms cubic-bezier(.2,.8,.2,1), background-color .2s ease',
              '&:hover': {
                bgcolor: gold[400],
                height: `${Math.min(height + 8, 100)}%`,
              },
            }}
          />
        ))}
      </Stack>
    </Box>
  );
}
