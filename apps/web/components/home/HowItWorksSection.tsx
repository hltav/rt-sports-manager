import { Box, Container, Grid, Stack, Typography } from '@mui/material';
import { Badge } from '../common/Badge';
import { glassPanel, goldGradient, navy } from '../theme';
import { BetRow } from './dashboard/BetRow';

const steps = [
  [
    'Cadastre sua banca inicial',
    'Defina o valor da sua banca e o valor padrao da sua unidade (stake).',
  ],
  [
    'Registre seus palpites rapidamente',
    'Adicione entradas em segundos pelo computador ou celular com suporte a multiplos mercados.',
  ],
  [
    'Evolua com relatorios automaticos',
    'Identifique seus pontos fortes, elimine vazamentos e aumente sua lucratividade.',
  ],
];

export function HowItWorksSection() {
  return (
    <Box component="section" id="como-funciona" sx={{ py: 12 }}>
      <Container maxWidth="lg">
        <Grid container spacing={6} alignItems="center">
          <Grid size={{ xs: 12, lg: 6 }}>
            <Stack spacing={3}>
              <Badge>Fluxo Simplificado</Badge>
              <Typography
                component="h2"
                sx={{
                  color: '#fff',
                  fontSize: { xs: 32, md: 40 },
                  fontWeight: 900,
                  lineHeight: 1.12,
                }}
              >
                Como a RT Sports Manager otimiza seus resultados
              </Typography>
              <Typography sx={{ color: '#D1D5DB', lineHeight: 1.8 }}>
                Esqueca planilhas confusas e cadernos de anotacoes. Nossa
                plataforma foi construida por apostadores para apostadores que
                levam o negocio a serio.
              </Typography>
              <Stack spacing={2}>
                {steps.map(([title, text], index) => (
                  <Stack
                    direction="row"
                    spacing={2}
                    alignItems="flex-start"
                    key={title}
                  >
                    <Box
                      sx={{
                        width: 32,
                        height: 32,
                        borderRadius: 1,
                        display: 'grid',
                        placeItems: 'center',
                        color: navy[900],
                        background: goldGradient,
                        fontWeight: 900,
                        flexShrink: 0,
                      }}
                    >
                      {index + 1}
                    </Box>
                    <Box>
                      <Typography sx={{ color: '#fff', fontWeight: 900 }}>
                        {title}
                      </Typography>
                      <Typography
                        sx={{ color: '#9CA3AF', fontSize: 14, mt: 0.5 }}
                      >
                        {text}
                      </Typography>
                    </Box>
                  </Stack>
                ))}
              </Stack>
            </Stack>
          </Grid>
          <Grid size={{ xs: 12, lg: 6 }}>
            <Box
              sx={{
                ...glassPanel,
                borderRadius: 2,
                p: 3,
                position: 'relative',
                overflow: 'hidden',
              }}
            >
              <Box
                sx={{
                  position: 'absolute',
                  right: -50,
                  bottom: -50,
                  width: 190,
                  height: 190,
                  bgcolor: 'rgba(234,179,8,0.1)',
                  borderRadius: '50%',
                  filter: 'blur(28px)',
                }}
              />
              <Stack
                direction="row"
                justifyContent="space-between"
                sx={{
                  pb: 1.8,
                  mb: 2,
                  borderBottom: '1px solid rgba(255,255,255,0.1)',
                }}
              >
                <Typography
                  sx={{ color: '#fff', fontSize: 14, fontWeight: 900 }}
                >
                  Ultimas Entradas Registradas
                </Typography>
                <Typography
                  sx={{ color: '#FACC15', fontSize: 12, fontWeight: 800 }}
                >
                  Ver todas
                </Typography>
              </Stack>
              <BetRow
                title="Real Madrid vs Barcelona"
                detail="Ambas Marcam - Odd: 1.72"
                result="+R$ 108,00"
                status="Green"
              />
              <BetRow
                title="Lakers vs Celtics"
                detail="Over 224.5 - Odd: 1.91"
                result="+R$ 136,50"
                status="Green"
                sport="basketball"
              />
              <BetRow
                title="Manchester City vs Liverpool"
                detail="Vitoria City - Odd: 1.65"
                result="-R$ 100,00"
                status="Red"
                danger
              />
            </Box>
          </Grid>
        </Grid>
      </Container>
    </Box>
  );
}
