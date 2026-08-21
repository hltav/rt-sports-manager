'use client';

import CloseIcon from '@mui/icons-material/Close';
import MenuIcon from '@mui/icons-material/Menu';
import {
  AppBar,
  Box,
  Button,
  Container,
  Divider,
  Drawer,
  IconButton,
  Stack,
} from '@mui/material';
import { useState } from 'react';
import { BrandLogo } from '../common/BrandLogo';
import { GoldButton } from '../common/GoldButton';
import { navItems } from '../home/homeData';
import { glassPanel, gold, navy } from '../theme';
import { scrollToSection } from '../utils/format';

export function SiteHeader({
  openAuth,
}: {
  openAuth: (mode: 'login' | 'register') => void;
}) {
  const [drawerOpen, setDrawerOpen] = useState(false);

  return (
    <>
      <AppBar
        position="fixed"
        elevation={0}
        sx={{
          ...glassPanel,
          borderLeft: 0,
          borderRight: 0,
          borderTop: 0,
          borderRadius: 0,
        }}
      >
        <Container maxWidth="lg">
          <Stack
            direction="row"
            alignItems="center"
            justifyContent="space-between"
            sx={{ height: 80 }}
          >
            <Box component="a" sx={{ display: 'block' }}>
              <BrandLogo />
            </Box>

            <Stack
              direction="row"
              spacing={3.5}
              sx={{ display: { xs: 'none', md: 'flex' }, color: '#D1D5DB' }}
            >
              {navItems.map(([label, id]) => (
                <Button
                  key={id}
                  onClick={() => scrollToSection(id)}
                  sx={{
                    color: 'inherit',
                    fontSize: 14,
                    fontWeight: 700,
                    textTransform: 'none',
                    minWidth: 0,
                    p: 0,
                    '&:hover': { color: gold[400], bgcolor: 'transparent' },
                  }}
                >
                  {label}
                </Button>
              ))}
            </Stack>

            <Stack direction="row" spacing={1.5} alignItems="center">
              <Button
                onClick={() => openAuth('login')}
                sx={{
                  display: { xs: 'none', sm: 'inline-flex' },
                  color: '#D1D5DB',
                  fontWeight: 800,
                  textTransform: 'none',
                }}
              >
                Entrar
              </Button>
              <GoldButton
                onClick={() => openAuth('register')}
                sx={{ px: 2.5, py: 1.1 }}
              >
                Comecar Agora
              </GoldButton>
              <IconButton
                onClick={() => setDrawerOpen(true)}
                sx={{ display: { md: 'none' }, color: '#D1D5DB' }}
                aria-label="Abrir menu"
              >
                <MenuIcon />
              </IconButton>
            </Stack>
          </Stack>
        </Container>
      </AppBar>

      <Drawer
        anchor="right"
        open={drawerOpen}
        onClose={() => setDrawerOpen(false)}
        PaperProps={{
          sx: { ...glassPanel, width: 300, p: 3, bgcolor: navy[900] },
        }}
      >
        <Stack spacing={2.5}>
          <Stack
            direction="row"
            justifyContent="space-between"
            alignItems="center"
          >
            <BrandLogo compact />
            <IconButton
              onClick={() => setDrawerOpen(false)}
              aria-label="Fechar menu"
            >
              <CloseIcon />
            </IconButton>
          </Stack>
          <Divider sx={{ borderColor: 'rgba(255,255,255,0.1)' }} />
          {navItems.map(([label, id]) => (
            <Button
              key={id}
              onClick={() => {
                setDrawerOpen(false);
                scrollToSection(id);
              }}
              sx={{
                justifyContent: 'flex-start',
                color: '#D1D5DB',
                textTransform: 'none',
              }}
            >
              {label}
            </Button>
          ))}
          <Divider sx={{ borderColor: 'rgba(255,255,255,0.1)' }} />
          <Button onClick={() => openAuth('login')} sx={{ color: '#D1D5DB' }}>
            Entrar
          </Button>
          <GoldButton onClick={() => openAuth('register')}>
            Criar Conta
          </GoldButton>
        </Stack>
      </Drawer>
    </>
  );
}
