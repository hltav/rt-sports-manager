'use client';

import { Box, Container, Stack, Typography } from '@mui/material';
import Link from 'next/link';
import type { ReactNode } from 'react';
import { BrandLogo } from '../common/BrandLogo';
import { glassPanel, navy } from '../theme';

export function AuthPageFrame({
  title,
  subtitle,
  children,
}: {
  title: string;
  subtitle: string;
  children: ReactNode;
}) {
  return (
    <Box sx={{ minHeight: '100vh', bgcolor: navy[900], py: { xs: 4, sm: 7 } }}>
      <Container maxWidth="sm">
        <Stack spacing={4}>
          <Box component={Link} href="/" sx={{ alignSelf: 'flex-start' }}>
            <BrandLogo />
          </Box>
          <Stack
            spacing={3}
            sx={{
              ...glassPanel,
              borderRadius: 2,
              p: { xs: 2.5, sm: 4 },
              width: '100%',
              overflow: 'hidden',
            }}
          >
            <Stack spacing={1}>
              <Typography component="h1" variant="h4" fontWeight={900}>
                {title}
              </Typography>
              <Typography color="#9CA3AF">{subtitle}</Typography>
            </Stack>
            {children}
          </Stack>
        </Stack>
      </Container>
    </Box>
  );
}
