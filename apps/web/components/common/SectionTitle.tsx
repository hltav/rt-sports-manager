import { Stack, Typography } from '@mui/material';
import { gold } from '../theme';

export function SectionTitle({
  eyebrow,
  title,
  text,
}: {
  eyebrow: string;
  title: string;
  text?: string;
}) {
  return (
    <Stack
      spacing={1.5}
      alignItems="center"
      textAlign="center"
      sx={{ maxWidth: 760, mx: 'auto', mb: 8 }}
    >
      <Typography
        sx={{
          color: gold[400],
          fontSize: 12,
          fontWeight: 900,
          textTransform: 'uppercase',
          letterSpacing: 2,
        }}
      >
        {eyebrow}
      </Typography>
      <Typography
        component="h2"
        sx={{
          color: '#fff',
          fontSize: { xs: 32, md: 40 },
          fontWeight: 900,
          lineHeight: 1.12,
        }}
      >
        {title}
      </Typography>
      {text && <Typography sx={{ color: '#9CA3AF' }}>{text}</Typography>}
    </Stack>
  );
}
