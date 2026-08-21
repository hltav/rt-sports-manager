'use client';

import { Box, CssBaseline, ThemeProvider } from '@mui/material';
import { useMemo, useState } from 'react';
import { AuthDialog } from '../layout/AuthDialog';
import { Footer } from '../layout/Footer';
import { SiteHeader } from '../layout/SiteHeader';
import { navy, theme } from '../theme';
import { FeaturesSection } from './FeaturesSection';
import { HeroSection } from './HeroSection';
import { HowItWorksSection } from './HowItWorksSection';
import { PricingSection } from './PricingSection';
import { SimulatorSection } from './SimulatorSection';

export function HomePage() {
  const [authOpen, setAuthOpen] = useState(false);
  const [authMode, setAuthMode] = useState<'login' | 'register'>('register');
  const [sim, setSim] = useState({ bankroll: 5000, entries: 60, winRate: 62 });

  const simulation = useMemo(() => {
    const estimatedRoi = Number(((sim.winRate - 52) * 0.45).toFixed(1));
    const profit = sim.bankroll * (estimatedRoi / 100);
    return {
      estimatedRoi,
      profit,
      finalBankroll: sim.bankroll + profit,
    };
  }, [sim]);

  const openAuth = (mode: 'login' | 'register') => {
    setAuthMode(mode);
    setAuthOpen(true);
  };

  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <Box
        sx={{
          minHeight: '100vh',
          width: '100%',
          maxWidth: '100vw',
          overflowX: 'clip',
          bgcolor: navy[900],
        }}
      >
        <SiteHeader openAuth={openAuth} />
        <Box
          component="main"
          sx={{
            pt: { xs: 15, md: 18 },
            width: '100%',
            maxWidth: '100vw',
            overflowX: 'clip',
            overflowY: 'visible',
            background:
              'radial-gradient(circle at 72% 14%, rgba(234,179,8,0.13) 0%, rgba(11,15,25,0) 20%)',
          }}
        >
          <HeroSection openAuth={openAuth} />
          <FeaturesSection />
          <HowItWorksSection />
          <SimulatorSection sim={sim} setSim={setSim} simulation={simulation} />
          <PricingSection openAuth={openAuth} />
        </Box>
        <Footer />
        <AuthDialog
          open={authOpen}
          mode={authMode}
          onClose={() => setAuthOpen(false)}
        />
      </Box>
    </ThemeProvider>
  );
}
