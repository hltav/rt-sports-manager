import { Box, Stack, Typography } from '@mui/material';
import { glassCard } from '../../theme';

export function MiniStat({
  label,
  value,
  detail,
  color,
  icon,
}: {
  label: string;
  value: string;
  detail: string;
  color: string;
  icon: React.ReactNode;
}) {
  return (
    <Box
      sx={{
        ...glassCard,
        borderRadius: 1.2,
        p: { xs: 1.2, sm: 1.45 },
        minHeight: { xs: 74, sm: 78 },
      }}
    >
      <Stack
        direction="row"
        justifyContent="space-between"
        sx={{ color: '#9CA3AF', mb: 0.5 }}
      >
        <Typography sx={{ fontSize: { xs: 10, sm: 11 } }}>{label}</Typography>
        {icon}
      </Stack>
      <Typography
        sx={{
          color,
          fontSize: { xs: 18, sm: 20 },
          fontWeight: 900,
          lineHeight: 1.15,
        }}
      >
        {value}
      </Typography>
      <Typography
        sx={{
          color: '#6B7280',
          fontSize: { xs: 8.5, sm: 9.5 },
          whiteSpace: 'nowrap',
          overflow: 'hidden',
          textOverflow: 'ellipsis',
        }}
      >
        {detail}
      </Typography>
    </Box>
  );
}
