import { Box, Stack, Typography } from '@mui/material';
import CheckIcon from '@mui/icons-material/Check';
import SportsBasketballIcon from '@mui/icons-material/SportsBasketball';
import SportsSoccerIcon from '@mui/icons-material/SportsSoccer';
import { glassCard } from '../../theme';

export function BetRow({
  title,
  detail,
  result,
  status,
  danger = false,
  sport = 'soccer',
}: {
  title: string;
  detail: string;
  result: string;
  status: string;
  danger?: boolean;
  sport?: 'soccer' | 'basketball';
}) {
  const color = danger ? '#F87171' : '#34D399';

  return (
    <Box
      sx={{
        ...glassCard,
        mt: 1.4,
        borderRadius: 1.3,
        p: { xs: 1.1, sm: 1.25 },
      }}
    >
      <Stack
        direction="row"
        alignItems="center"
        justifyContent="space-between"
        spacing={1.5}
      >
        <Stack
          direction="row"
          spacing={1.2}
          alignItems="center"
          sx={{ minWidth: 0 }}
        >
          <Box
            sx={{
              width: { xs: 34, sm: 38 },
              height: { xs: 34, sm: 38 },
              borderRadius: 1.2,
              display: 'grid',
              placeItems: 'center',
              color,
              bgcolor: danger
                ? 'rgba(239,68,68,0.18)'
                : 'rgba(16,185,129,0.18)',
              flexShrink: 0,
            }}
          >
            {sport === 'basketball' ? (
              <SportsBasketballIcon />
            ) : danger ? (
              <SportsSoccerIcon />
            ) : (
              <CheckIcon />
            )}
          </Box>
          <Box sx={{ minWidth: 0 }}>
            <Typography
              sx={{
                color: '#fff',
                fontSize: { xs: 10.5, sm: 11.5 },
                fontWeight: 900,
                whiteSpace: 'nowrap',
                overflow: 'hidden',
                textOverflow: 'ellipsis',
              }}
            >
              {title}
            </Typography>
            <Typography
              sx={{
                color: '#9CA3AF',
                fontSize: { xs: 8.5, sm: 9.5 },
                whiteSpace: 'nowrap',
                overflow: 'hidden',
                textOverflow: 'ellipsis',
              }}
            >
              {detail}
            </Typography>
          </Box>
        </Stack>
        <Box textAlign="right" sx={{ flexShrink: 0 }}>
          <Typography
            sx={{ color, fontSize: { xs: 10.5, sm: 11.5 }, fontWeight: 900 }}
          >
            {result}
          </Typography>
          <Typography sx={{ color: '#6B7280', fontSize: 8.5 }}>
            {status}
          </Typography>
        </Box>
      </Stack>
    </Box>
  );
}
