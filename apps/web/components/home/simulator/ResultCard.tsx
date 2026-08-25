import { Box, Grid, Typography } from '@mui/material';
import { glassCard } from '../../theme';

export function ResultCard({
  label,
  value,
  color,
}: {
  label: string;
  value: string;
  color: string;
}) {
  return (
    <Grid size={{ xs: 12, sm: 4 }}>
      <Box sx={{ ...glassCard, borderRadius: 1.5, p: 2, textAlign: 'center' }}>
        <Typography sx={{ color: '#9CA3AF', fontSize: 12, mb: 0.7 }}>
          {label}
        </Typography>
        <Typography
          sx={{ color, fontSize: { xs: 22, sm: 24 }, fontWeight: 900 }}
        >
          {value}
        </Typography>
      </Box>
    </Grid>
  );
}
