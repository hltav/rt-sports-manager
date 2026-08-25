import { Box, Container, Grid, Typography } from '@mui/material';
import AccountBalanceWalletOutlinedIcon from '@mui/icons-material/AccountBalanceWalletOutlined';
import AnalyticsOutlinedIcon from '@mui/icons-material/AnalyticsOutlined';
import HistoryIcon from '@mui/icons-material/History';
import SecurityIcon from '@mui/icons-material/Security';
import { SectionTitle } from '../common/SectionTitle';
import { glassCard, gold } from '../theme';

const features = [
  {
    title: 'Banca Automatizada',
    text: 'Monitore saldo, unidades e crescimento com graficos de alta precisao em tempo real.',
    icon: <AccountBalanceWalletOutlinedIcon />,
  },
  {
    title: 'Analise de Desempenho',
    text: 'Filtre por esporte, mercado, tipster ou campeonato para descobrir onde voce tem mais lucro.',
    icon: <AnalyticsOutlinedIcon />,
  },
  {
    title: 'Historico Inteligente',
    text: 'Acesse cada entrada registrada com detalhes de odd, stake e anotacoes pessoais de leitura.',
    icon: <HistoryIcon />,
  },
  {
    title: 'Gestao de Risco',
    text: 'Proteja seu capital com alertas inteligentes de exposicao e calculo automatico de units.',
    icon: <SecurityIcon />,
  },
];

export function FeaturesSection() {
  return (
    <Box
      component="section"
      id="recursos"
      sx={{
        py: 12,
        bgcolor: 'rgba(17,24,39,0.5)',
        borderTop: '1px solid rgba(255,255,255,0.05)',
        borderBottom: '1px solid rgba(255,255,255,0.05)',
      }}
    >
      <Container maxWidth="lg">
        <SectionTitle
          eyebrow="Por que a RT Sports Manager?"
          title="Tudo o que voce precisa para operar como um trader profissional"
          text="Elimine o amadorismo e tome decisoes embasadas em metricas consolidadas da sua banca."
        />
        <Grid container spacing={3}>
          {features.map((feature) => (
            <Grid key={feature.title} size={{ xs: 12, md: 6, lg: 3 }}>
              <Box
                sx={{
                  ...glassCard,
                  height: '100%',
                  borderRadius: 2,
                  p: 3,
                  transition: 'border-color .2s ease',
                  '&:hover': { borderColor: 'rgba(234,179,8,0.4)' },
                }}
              >
                <Box
                  sx={{
                    width: 48,
                    height: 48,
                    borderRadius: 1.5,
                    display: 'grid',
                    placeItems: 'center',
                    color: gold[400],
                    bgcolor: 'rgba(234,179,8,0.1)',
                    mb: 2.5,
                  }}
                >
                  {feature.icon}
                </Box>
                <Typography
                  sx={{ color: '#fff', fontWeight: 900, fontSize: 18, mb: 1 }}
                >
                  {feature.title}
                </Typography>
                <Typography
                  sx={{ color: '#9CA3AF', fontSize: 14, lineHeight: 1.7 }}
                >
                  {feature.text}
                </Typography>
              </Box>
            </Grid>
          ))}
        </Grid>
      </Container>
    </Box>
  );
}
