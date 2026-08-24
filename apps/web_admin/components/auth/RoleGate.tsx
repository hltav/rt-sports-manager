"use client";

import LockOutlinedIcon from "@mui/icons-material/LockOutlined";
import { Box, Button, Paper, Stack, Typography } from "@mui/material";
import { useRouter } from "next/navigation";
import type { ReactNode } from "react";

import { useAuth } from "../providers/AuthProvider";
import type { AdminRole } from "../../lib/auth/types";

type RoleGateProps = {
  allow: (role: AdminRole | null) => boolean;
  children: ReactNode;
  message?: string;
};

export function RoleGate({ allow, children, message }: RoleGateProps) {
  const router = useRouter();
  const { role } = useAuth();

  if (allow(role)) {
    return <>{children}</>;
  }

  return (
    <Paper className="empty-panel" variant="outlined">
      <Stack alignItems="center" spacing={2}>
        <LockOutlinedIcon color="warning" fontSize="large" />
        <Box textAlign="center">
          <Typography component="h1" variant="h5" fontWeight={800}>
            Acesso indisponivel
          </Typography>
          <Typography color="text.secondary">
            {message ?? "Sua role atual nao permite acessar esta area."}
          </Typography>
        </Box>
        <Button onClick={() => router.replace("/")} variant="contained">
          Voltar ao inicio
        </Button>
      </Stack>
    </Paper>
  );
}
