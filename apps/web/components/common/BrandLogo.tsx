import { Box, Stack, Typography } from '@mui/material';
import { gold, navy } from '../theme';

export function BrandLogo({ compact = false }: { compact?: boolean }) {
  return (
    <Stack direction="row" alignItems="center" spacing={1.5}>
      <Box
        sx={{
          width: compact ? 32 : 40,
          height: compact ? 32 : 40,
          borderRadius: compact ? 1 : 1.5,
          display: 'grid',
          placeItems: 'center',
          color: gold[400],
          background: `linear-gradient(135deg, ${navy[800]}, ${navy[900]})`,
          border: '1px solid rgba(234,179,8,0.4)',
          boxShadow: '0 10px 35px rgba(234,179,8,0.1)',
        }}
      >
        <Box
          component="svg"
          viewBox="0 0 24 24"
          sx={{ width: compact ? 20 : 24, height: compact ? 20 : 24 }}
          fill="none"
        >
          <path
            d="M12 2.5 4.5 5.8v5.35c0 4.55 3.1 8.8 7.5 9.85 4.4-1.05 7.5-5.3 7.5-9.85V5.8L12 2.5Z"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d="M8.7 7.8h4.15c1.65 0 2.65.95 2.65 2.35 0 1.45-1 2.35-2.65 2.35H8.7V16.8"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d="m12.3 12.45 3.05 4.35"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </Box>
      </Box>
      <Box>
        <Typography
          sx={{
            fontWeight: 900,
            lineHeight: 1,
            fontSize: compact ? 14 : 18,
            color: 'rgba(255,255,255,0.92)',
          }}
        >
          RT SPORTS{' '}
          <Box component="span" sx={{ color: gold[400] }}>
            MANAGER
          </Box>
        </Typography>
        {!compact && (
          <Typography
            sx={{
              mt: 0.25,
              fontSize: 10,
              color: 'rgba(209,213,219,0.72)',
              fontWeight: 700,
              textTransform: 'uppercase',
              letterSpacing: 2,
            }}
          >
            Analise & Gestao de Elite
          </Typography>
        )}
      </Box>
    </Stack>
  );
}
