"use client";

import LogoutIcon from "@mui/icons-material/Logout";
import MenuIcon from "@mui/icons-material/Menu";
import ShieldOutlinedIcon from "@mui/icons-material/ShieldOutlined";
import GroupOutlinedIcon from "@mui/icons-material/GroupOutlined";
import HomeOutlinedIcon from "@mui/icons-material/HomeOutlined";
import MonitorHeartOutlinedIcon from "@mui/icons-material/MonitorHeartOutlined";
import QueueOutlinedIcon from "@mui/icons-material/QueueOutlined";
import {
  AppBar,
  Avatar,
  Box,
  Button,
  Chip,
  CircularProgress,
  Divider,
  Drawer,
  IconButton,
  List,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  Stack,
  Toolbar,
  Typography,
} from "@mui/material";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useMemo, useState, type ReactNode } from "react";

import { useAuth } from "../providers/AuthProvider";
import { hasAdminAccess, type AdminRole } from "../../lib/auth/types";
import { canAccessMonitoring, canAccessQueues, canAccessUsers } from "../../lib/auth/roles";

const drawerWidth = 256;

function getDisplayName(email: string, firstname?: string, lastname?: string): string {
  const fullName = [firstname, lastname].filter(Boolean).join(" ").trim();
  return fullName || email;
}

export function AdminShell({ children }: { children: ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const { isAuthenticated, isLoading, logout, role, user } = useAuth();
  const [mobileOpen, setMobileOpen] = useState(false);

  const canAccessAdmin = hasAdminAccess(role);

  useEffect(() => {
    if (!isLoading && !isAuthenticated) {
      router.replace("/login");
    }
  }, [isAuthenticated, isLoading, router]);

  const displayName = useMemo(
    () => (user ? getDisplayName(user.email, user.firstname, user.lastname) : ""),
    [user],
  );

  async function handleLogout() {
    await logout();
    router.replace("/login");
  }

  function navigate(path: string) {
    router.push(path);
    setMobileOpen(false);
  }

  if (isLoading) {
    return (
      <Box className="centered-state">
        <CircularProgress size={32} />
        <Typography color="text.secondary">Validando sessao...</Typography>
      </Box>
    );
  }

  if (!isAuthenticated) {
    return null;
  }

  if (!canAccessAdmin) {
    return (
      <Box className="centered-state">
        <ShieldOutlinedIcon color="warning" fontSize="large" />
        <Typography component="h1" variant="h5" fontWeight={800}>
          Acesso administrativo indisponivel
        </Typography>
        <Typography color="text.secondary" maxWidth={440} textAlign="center">
          Sua sessao esta ativa, mas a role atual nao permite operar este painel.
        </Typography>
        <Button onClick={handleLogout} startIcon={<LogoutIcon />} variant="contained">
          Sair
        </Button>
      </Box>
    );
  }

  const navItems = [
    {
      label: "Inicio",
      description: "Dashboard",
      path: "/",
      icon: <HomeOutlinedIcon color="primary" />,
      allow: () => true,
    },
    {
      label: "Usuarios",
      description: "Gestao",
      path: "/users",
      icon: <GroupOutlinedIcon color="primary" />,
      allow: canAccessUsers,
    },
    {
      label: "Monitoring",
      description: "Metricas",
      path: "/monitoring",
      icon: <MonitorHeartOutlinedIcon color="primary" />,
      allow: canAccessMonitoring,
    },
    {
      label: "Queues",
      description: "Jobs",
      path: "/queues",
      icon: <QueueOutlinedIcon color="primary" />,
      allow: canAccessQueues,
    },
  ].filter((item) => item.allow(role as AdminRole | null));

  const drawer = (
    <Box className="admin-drawer">
      <Stack spacing={0.75} className="admin-brand">
        <Typography fontWeight={900}>RTSM Admin</Typography>
        <Typography color="text.secondary" fontSize={13}>
          Painel operacional
        </Typography>
      </Stack>

      <Divider />

      <List>
        {navItems.map((item) => (
          <ListItemButton
            key={item.path}
            onClick={() => navigate(item.path)}
            selected={pathname === item.path}
          >
            <ListItemIcon>{item.icon}</ListItemIcon>
            <ListItemText primary={item.label} secondary={item.description} />
          </ListItemButton>
        ))}
      </List>
    </Box>
  );

  return (
    <Box className="admin-layout">
      <AppBar className="admin-appbar" color="inherit" elevation={0}>
        <Toolbar>
          <IconButton
            aria-label="Abrir navegacao"
            edge="start"
            onClick={() => setMobileOpen((open) => !open)}
            sx={{ display: { md: "none" }, mr: 1 }}
          >
            <MenuIcon />
          </IconButton>

          <Box sx={{ flexGrow: 1 }}>
            <Typography component="p" fontWeight={800} sx={{ display: { xs: "none", sm: "block" } }}>
              Painel administrativo
            </Typography>
          </Box>

          <Stack alignItems="center" direction="row" spacing={{ xs: 0.75, sm: 1.5 }} sx={{ minWidth: 0 }}>
            <Chip color="primary" label={role} size="small" sx={{ display: { xs: "none", sm: "inline-flex" } }} variant="outlined" />
            <Avatar sx={{ width: 32, height: 32 }}>{displayName.slice(0, 1).toUpperCase()}</Avatar>
            <Box sx={{ display: { xs: "none", sm: "block" } }}>
              <Typography fontSize={14} fontWeight={700}>
                {displayName}
              </Typography>
              <Typography color="text.secondary" fontSize={12}>
                {user?.email}
              </Typography>
            </Box>
            <Button
              aria-label="Sair"
              onClick={handleLogout}
              startIcon={<LogoutIcon />}
              sx={{ minWidth: { xs: 40, sm: 64 }, px: { xs: 1, sm: 2 } }}
              variant="outlined"
            >
              <Box component="span" sx={{ display: { xs: "none", sm: "inline" } }}>
                Sair
              </Box>
            </Button>
          </Stack>
        </Toolbar>
      </AppBar>

      <Box component="nav" sx={{ width: { md: drawerWidth }, flexShrink: { md: 0 } }}>
        <Drawer
          ModalProps={{ keepMounted: true }}
          onClose={() => setMobileOpen(false)}
          open={mobileOpen}
          sx={{ display: { xs: "block", md: "none" } }}
          variant="temporary"
        >
          {drawer}
        </Drawer>
        <Drawer
          open
          sx={{ display: { xs: "none", md: "block" } }}
          variant="permanent"
        >
          {drawer}
        </Drawer>
      </Box>

      <Box component="main" className="admin-content">
        {children}
      </Box>
    </Box>
  );
}
