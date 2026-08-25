'use client';

import { Paper, Stack, Typography } from '@mui/material';
import type { ReactNode } from 'react';

export function MetricCard({
  label,
  value,
  helper,
}: {
  label: string;
  value: ReactNode;
  helper?: ReactNode;
}) {
  return (
    <Paper sx={{ p: 2, borderRadius: 2, minHeight: 108 }}>
      <Stack spacing={0.5}>
        <Typography color="text.secondary" fontSize={13} fontWeight={700}>
          {label}
        </Typography>
        <Typography
          component="div"
          variant="h5"
          fontWeight={900}
          sx={{ wordBreak: 'break-word' }}
        >
          {value}
        </Typography>
        {helper ? (
          <Typography component="div" color="text.secondary" fontSize={13}>
            {helper}
          </Typography>
        ) : null}
      </Stack>
    </Paper>
  );
}
