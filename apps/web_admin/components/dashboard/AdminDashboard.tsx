"use client";

import GroupOutlinedIcon from "@mui/icons-material/GroupOutlined";
import MonitorHeartOutlinedIcon from "@mui/icons-material/MonitorHeartOutlined";
import QueueOutlinedIcon from "@mui/icons-material/QueueOutlined";
import {
  Box,
  Button,
  Chip,
  Paper,
  Stack,
  Typography,
} from "@mui/material";
import { useRouter } from "next/navigation";

import { useAuth } from "../providers/AuthProvider";
import { canAccessMonitoring, canAccessQueues, canAccessUsers } from "../../lib/auth/roles";

export function AdminDashboard() {
  const router = useRouter();
  const { role, user } = useAuth();

  const shortcuts = [
    {
      label: "Usuarios",
      description: "Listagem, busca e operacoes administrativas.",
      path: "/users",
      icon: <GroupOutlinedIcon />,
      enabled: canAccessUsers(role),
    },
    {
      label: "Monitoring",
      description: "Metricas operacionais reais da API.",
      path: "/monitoring",
      icon: <MonitorHeartOutlinedIcon />,
      enabled: canAccessMonitoring(role),
    },
    {
      label: "Queues",
      description: "Filas, jobs e snapshots administrativos.",
      path: "/queues",
      icon: <QueueOutlinedIcon />,
      enabled: canAccessQueues(role),
    },
  ];

  return (
    <Stack spacing={3}>
      <Box>
        <Typography color="secondary" fontSize={12} fontWeight={800} textTransform="uppercase">
          Dashboard administrativo
        </Typography>
        <Typography component="h1" variant="h4" fontWeight={900}>
          Visao operacional
        </Typography>
        <Typography color="text.secondary">
          Atalhos e contexto da sessao atual. Nenhum dado mock e apresentado como metrica real.
        </Typography>
      </Box>

      <Box className="metric-grid">
        <Paper className="metric-card" variant="outlined">
          <Typography color="text.secondary" fontSize={13}>Sessao</Typography>
          <Typography variant="h5" fontWeight={900}>{user?.email}</Typography>
          <Chip label={role ?? "UNKNOWN"} size="small" sx={{ mt: 1 }} />
        </Paper>

        <Paper className="metric-card" variant="outlined">
          <Typography color="text.secondary" fontSize={13}>Permissoes visuais</Typography>
          <Typography variant="h5" fontWeight={900}>
            {shortcuts.filter((item) => item.enabled).length}
          </Typography>
          <Typography color="text.secondary">Areas disponiveis para sua role</Typography>
        </Paper>
      </Box>

      <Box className="shortcut-grid">
        {shortcuts.map((item) => (
          <Paper className="shortcut-card" key={item.path} variant="outlined">
            <Stack spacing={2}>
              <Stack alignItems="center" direction="row" spacing={1.5}>
                {item.icon}
                <Typography fontWeight={900}>{item.label}</Typography>
              </Stack>
              <Typography color="text.secondary">{item.description}</Typography>
              <Button disabled={!item.enabled} onClick={() => router.push(item.path)} variant="contained">
                Abrir
              </Button>
            </Stack>
          </Paper>
        ))}
      </Box>
    </Stack>
  );
}
