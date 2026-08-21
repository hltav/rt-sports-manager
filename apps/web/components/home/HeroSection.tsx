import ArrowForwardIcon from '@mui/icons-material/ArrowForward';
import AutoGraphIcon from '@mui/icons-material/AutoGraph';
import PlayArrowIcon from '@mui/icons-material/PlayArrow';
import { Box, Button, Container, Grid, Stack, Typography } from '@mui/material';
import { Badge } from '../common/Badge';
import { GoldButton } from '../common/GoldButton';
import { glassCard, gold, goldText } from '../theme';
import { scrollToSection } from '../utils/format';
import { DashboardPreview } from './dashboard/DashboardPreview';

export function HeroSection({
  openAuth,
}: {
  openAuth: (mode: 'login' | 'register') => void;
}) {
  return (
    <Box
      component="section"
      sx={{ pb: { xs: 10, md: 16 }, position: 'relative' }}
    >
      <Box
        sx={{
          position: 'absolute',
          inset: 0,
          backgroundImage:
            'linear-gradient(to right, rgba(31,41,55,0.08) 1px, transparent 1px), linear-gradient(to bottom, rgba(31,41,55,0.08) 1px, transparent 1px)',
          backgroundSize: '4rem 4rem',
          maskImage:
            'radial-gradient(ellipse 60% 50% at 50% 0%, #000 70%, transparent 100%)',
          zIndex: 0,
        }}
      />
      <Container maxWidth="lg" sx={{ position: 'relative', zIndex: 1 }}>
        <Grid container spacing={{ xs: 6, lg: 7 }} alignItems="center">
          <Grid size={{ xs: 12, lg: 6.4 }}>
            <Stack
              spacing={3}
              alignItems={{ xs: 'center', lg: 'flex-start' }}
              textAlign={{ xs: 'center', lg: 'left' }}
            >
              <Badge icon={<AutoGraphIcon fontSize="small" />}>
                Gestao e Inteligencia para Apostadores
              </Badge>
              <Typography
                component="h1"
                sx={{
                  color: '#fff',
                  fontSize: { xs: 38, sm: 52, lg: 60 },
                  fontWeight: 900,
                  lineHeight: 1.08,
                  maxWidth: 720,
                }}
              >
                Transforme suas apostas em{' '}
                <Box
                  component="span"
                  sx={{
                    background: goldText,
                    WebkitBackgroundClip: 'text',
                    WebkitTextFillColor: 'transparent',
                  }}
                >
                  decisoes inteligentes
                </Box>
              </Typography>
              <Typography
                sx={{
                  color: '#D1D5DB',
                  fontSize: { xs: 17, sm: 19 },
                  lineHeight: 1.65,
                  maxWidth: 660,
                }}
              >
                Centralize sua banca, acompanhe resultados em tempo real e
                identifique padroes com dados claros sobre a sua operacao
                profissional.
              </Typography>
              <Stack
                direction={{ xs: 'column', sm: 'row' }}
                spacing={2}
                sx={{ width: { xs: '100%', sm: 'auto' }, pt: 1 }}
              >
                <GoldButton
                  onClick={() => openAuth('register')}
                  endIcon={<ArrowForwardIcon />}
                  sx={{ px: 4, py: 1.8 }}
                >
                  Criar Conta Gratuitamente
                </GoldButton>
                <Button
                  onClick={() => scrollToSection('como-funciona')}
                  startIcon={<PlayArrowIcon sx={{ color: gold[400] }} />}
                  sx={{
                    ...glassCard,
                    color: '#fff',
                    fontWeight: 800,
                    px: 4,
                    py: 1.8,
                    textTransform: 'none',
                    borderRadius: 1.5,
                  }}
                >
                  Ver Demonstracao
                </Button>
              </Stack>
              <Grid
                container
                spacing={3}
                sx={{
                  pt: 4,
                  borderTop: '1px solid rgba(255,255,255,0.1)',
                  maxWidth: 560,
                }}
              >
                {[
                  ['+R$ 2.4M', 'Bancas Geridas', '#fff'],
                  ['98.4%', 'Precisao de Dados', gold[400]],
                  ['4.9/5.0', 'Avaliacao Pro', '#fff'],
                ].map(([value, label, color]) => (
                  <Grid size={4} key={label}>
                    <Typography
                      sx={{
                        color,
                        fontSize: { xs: 20, sm: 30 },
                        fontWeight: 900,
                      }}
                    >
                      {value}
                    </Typography>
                    <Typography
                      sx={{ color: '#9CA3AF', fontSize: 12, fontWeight: 700 }}
                    >
                      {label}
                    </Typography>
                  </Grid>
                ))}
              </Grid>
            </Stack>
          </Grid>
          <Grid
            size={{ xs: 12, lg: 5.6 }}
            sx={{
              display: 'flex',
              justifyContent: { xs: 'center', lg: 'flex-end' },
            }}
          >
            <DashboardPreview />
          </Grid>
        </Grid>
      </Container>
    </Box>
  );
}
