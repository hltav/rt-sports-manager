'use client';

import { Alert, Box, CircularProgress, Stack, Typography } from '@mui/material';

export function LoadingBlock({ label = 'Carregando...' }: { label?: string }) {
  return (
    <Box sx={{ py: 5, display: 'grid', placeItems: 'center' }}>
      <Stack spacing={2} alignItems="center">
        <CircularProgress size={28} />
        <Typography color="text.secondary">{label}</Typography>
      </Stack>
    </Box>
  );
}

export function ErrorBlock({ message }: { message: string }) {
  return <Alert severity="error">{message}</Alert>;
}

export function EmptyBlock({
  title,
  action,
}: {
  title: string;
  action?: string;
}) {
  return (
    <Box sx={{ py: 4, textAlign: 'center', color: 'text.secondary' }}>
      <Typography fontWeight={800} color="text.primary">
        {title}
      </Typography>
      {action ? <Typography sx={{ mt: 0.5 }}>{action}</Typography> : null}
    </Box>
  );
}
