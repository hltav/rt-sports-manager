import { Box, Stack } from '@mui/material';
import { glassCard, gold } from '../theme';

export function Badge({
  children,
  icon,
}: {
  children: React.ReactNode;
  icon?: React.ReactNode;
}) {
  return (
    <Stack
      direction="row"
      spacing={1}
      alignItems="center"
      sx={{
        ...glassCard,
        borderColor: 'rgba(234,179,8,0.35)',
        color: gold[400],
        px: 1.7,
        py: 0.75,
        borderRadius: 999,
        fontSize: 12,
        fontWeight: 900,
        textTransform: 'uppercase',
      }}
    >
      {icon}
      <Box>{children}</Box>
    </Stack>
  );
}
