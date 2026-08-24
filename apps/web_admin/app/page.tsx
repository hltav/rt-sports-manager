import { Box, Paper, Stack, Typography } from "@mui/material";

import { AdminShell } from "../components/shell/AdminShell";

export default function AdminHomePage() {
  return (
    <AdminShell>
      <Stack spacing={3}>
        <Box>
          <Typography color="secondary" fontSize={12} fontWeight={800} textTransform="uppercase">
            Fundacao administrativa
          </Typography>
          <Typography component="h1" variant="h4" fontWeight={900}>
            Painel pronto para receber as telas administrativas
          </Typography>
        </Box>

        <Paper className="foundation-panel" variant="outlined">
          <Typography fontWeight={800} gutterBottom>
            Lote 1 concluido no app admin
          </Typography>
          <Typography color="text.secondary">
            Sessao, cliente HTTP, theme MUI, shell protegido e logout estao
            conectados aos contratos atuais da API. As operacoes administrativas
            finais permanecem reservadas para o Lote 2.
          </Typography>
        </Paper>
      </Stack>
    </AdminShell>
  );
}
