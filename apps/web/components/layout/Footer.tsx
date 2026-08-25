import { Box, Container, IconButton, Stack, Typography } from '@mui/material';
import InstagramIcon from '@mui/icons-material/Instagram';
import TwitterIcon from '@mui/icons-material/Twitter';
import { BrandLogo } from '../common/BrandLogo';
import { gold, navy } from '../theme';

export function Footer() {
  return (
    <Box
      component="footer"
      sx={{
        bgcolor: navy[900],
        borderTop: '1px solid rgba(255,255,255,0.1)',
        py: 6,
      }}
    >
      <Container maxWidth="lg">
        <Stack
          direction={{ xs: 'column', md: 'row' }}
          alignItems="center"
          justifyContent="space-between"
          spacing={3}
        >
          <BrandLogo compact />
          <Typography
            sx={{ color: '#6B7280', fontSize: 12, textAlign: 'center' }}
          >
            © 2026 RT Sports Manager. Todos os direitos reservados. Apostas
            esportivas envolvem riscos financeiros. Jogue com responsabilidade.
          </Typography>
          <Stack direction="row" spacing={1}>
            <IconButton
              sx={{ color: '#9CA3AF', '&:hover': { color: gold[400] } }}
              aria-label="Instagram"
            >
              <InstagramIcon />
            </IconButton>
            <IconButton
              sx={{ color: '#9CA3AF', '&:hover': { color: gold[400] } }}
              aria-label="Twitter"
            >
              <TwitterIcon />
            </IconButton>
          </Stack>
        </Stack>
      </Container>
    </Box>
  );
}
