import { Box, Button, Container, Grid, Stack, Typography } from '@mui/material';
import CheckIcon from '@mui/icons-material/Check';
import { SectionTitle } from '../common/SectionTitle';
import { GoldButton } from '../common/GoldButton';
import { glassCard, glassPanel, gold, goldGradient, navy } from '../theme';
import { plans } from './homeData';

export function PricingSection({
  openAuth,
}: {
  openAuth: (mode: 'login' | 'register') => void;
}) {
  return (
    <Box component="section" id="planos" sx={{ py: 12 }}>
      <Container maxWidth="lg">
        <SectionTitle
          eyebrow="Planos e Precos"
          title="Escolha o plano ideal para a sua operacao"
          text="Comece organizando sua banca e evolua para analises avancadas, equipe e integracoes conforme sua operacao cresce."
        />
        <Grid container spacing={4} alignItems="stretch">
          {plans.map((plan) => (
            <Grid key={plan.name} size={{ xs: 12, md: 4 }}>
              <Box
                sx={{
                  ...glassPanel,
                  height: '100%',
                  minHeight: 520,
                  borderRadius: 2,
                  p: 4,
                  position: 'relative',
                  display: 'flex',
                  flexDirection: 'column',
                  justifyContent: 'space-between',
                  borderColor: plan.highlight
                    ? gold[500]
                    : 'rgba(255,255,255,0.08)',
                  borderWidth: plan.highlight ? 2 : 1,
                  transform: {
                    md: plan.highlight ? 'translateY(-8px)' : 'none',
                  },
                  boxShadow: plan.highlight
                    ? '0 24px 70px rgba(234,179,8,0.1)'
                    : undefined,
                }}
              >
                {plan.highlight && (
                  <Box
                    sx={{
                      position: 'absolute',
                      top: -14,
                      left: '50%',
                      transform: 'translateX(-50%)',
                      background: goldGradient,
                      color: navy[900],
                      px: 1.5,
                      py: 0.5,
                      borderRadius: 999,
                      fontSize: 10,
                      fontWeight: 900,
                      textTransform: 'uppercase',
                    }}
                  >
                    Mais Popular
                  </Box>
                )}
                <Box>
                  <Typography
                    sx={{ color: '#fff', fontSize: 18, fontWeight: 900, mb: 1 }}
                  >
                    {plan.name}
                  </Typography>
                  <Typography
                    sx={{
                      color: '#9CA3AF',
                      fontSize: 13,
                      lineHeight: 1.65,
                      minHeight: 66,
                    }}
                  >
                    {plan.description}
                  </Typography>
                  <Typography
                    sx={{
                      color: plan.highlight ? gold[400] : '#fff',
                      fontSize: 38,
                      fontWeight: 900,
                      mt: 3,
                    }}
                  >
                    {plan.price}
                    <Box
                      component="span"
                      sx={{ color: '#9CA3AF', fontSize: 12, fontWeight: 500 }}
                    >
                      /mes
                    </Box>
                  </Typography>
                  <Stack
                    spacing={1.5}
                    sx={{
                      mt: 3,
                      pt: 3,
                      borderTop: '1px solid rgba(255,255,255,0.1)',
                    }}
                  >
                    {plan.items.map((item) => (
                      <Stack
                        direction="row"
                        spacing={1}
                        alignItems="center"
                        key={item}
                      >
                        <CheckIcon sx={{ color: gold[400], fontSize: 18 }} />
                        <Typography
                          sx={{
                            color: '#D1D5DB',
                            fontSize: 13.5,
                            lineHeight: 1.5,
                          }}
                        >
                          {item}
                        </Typography>
                      </Stack>
                    ))}
                  </Stack>
                </Box>
                {plan.highlight ? (
                  <GoldButton
                    onClick={() => openAuth('register')}
                    sx={{ mt: 4, py: 1.3 }}
                  >
                    {plan.action}
                  </GoldButton>
                ) : (
                  <Button
                    onClick={() => openAuth('register')}
                    sx={{
                      ...glassCard,
                      mt: 4,
                      py: 1.3,
                      color: '#fff',
                      fontWeight: 900,
                      textTransform: 'none',
                      borderRadius: 1.5,
                    }}
                  >
                    {plan.action}
                  </Button>
                )}
              </Box>
            </Grid>
          ))}
        </Grid>
      </Container>
    </Box>
  );
}
