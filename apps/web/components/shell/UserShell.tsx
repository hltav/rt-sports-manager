'use client';

import AccountBalanceWalletOutlinedIcon from '@mui/icons-material/AccountBalanceWalletOutlined';
import DashboardOutlinedIcon from '@mui/icons-material/DashboardOutlined';
import EventNoteOutlinedIcon from '@mui/icons-material/EventNoteOutlined';
import LogoutIcon from '@mui/icons-material/Logout';
import MenuIcon from '@mui/icons-material/Menu';
import PersonOutlineOutlinedIcon from '@mui/icons-material/PersonOutlineOutlined';
import {
  AppBar,
  Avatar,
  Box,
  Button,
  Container,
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
} from '@mui/material';
import { usePathname, useRouter } from 'next/navigation';
import { useMemo, useState, type ReactNode } from 'react';
import { useAuth } from '../providers/AuthProvider';
import { AuthenticatedRoute } from './AuthenticatedRoute';

const drawerWidth = 252;

const navItems = [
  {
    label: 'Dashboard',
    path: '/dashboard',
    icon: <DashboardOutlinedIcon color="primary" />,
  },
  {
    label: 'Perfil',
    path: '/profile',
    icon: <PersonOutlineOutlinedIcon color="primary" />,
  },
  {
    label: 'Bankrolls',
    path: '/bankrolls',
    icon: <AccountBalanceWalletOutlinedIcon color="primary" />,
  },
  {
    label: 'Eventos',
    path: '/events',
    icon: <EventNoteOutlinedIcon color="primary" />,
  },
];

function displayName(user: ReturnType<typeof useAuth>['user']) {
  if (!user) return '';
  const fullName = [user.firstname, user.lastname]
    .filter(Boolean)
    .join(' ')
    .trim();
  return fullName || user.nickname || user.email;
}

export function UserShell({ children }: { children: ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const { logout, user } = useAuth();
  const [mobileOpen, setMobileOpen] = useState(false);
  const name = useMemo(() => displayName(user), [user]);

  async function handleLogout() {
    await logout();
    router.replace('/login');
  }

  function navigate(path: string) {
    router.push(path);
    setMobileOpen(false);
  }

  const drawer = (
    <Box
      sx={{
        width: drawerWidth,
        height: '100%',
        bgcolor: '#111827',
        color: '#F9FAFB',
      }}
    >
      <Stack spacing={0.5} sx={{ p: 2.5 }}>
        <Typography fontWeight={900}>RT Sports Manager</Typography>
        <Typography color="#9CA3AF" fontSize={13}>
          Area do usuario
        </Typography>
      </Stack>
      <Divider sx={{ borderColor: 'rgba(255,255,255,0.08)' }} />
      <List sx={{ px: 1 }}>
        {navItems.map((item) => (
          <ListItemButton
            key={item.path}
            onClick={() => navigate(item.path)}
            selected={
              pathname === item.path || pathname.startsWith(`${item.path}/`)
            }
            sx={{ borderRadius: 1, mb: 0.5 }}
          >
            <ListItemIcon>{item.icon}</ListItemIcon>
            <ListItemText primary={item.label} />
          </ListItemButton>
        ))}
      </List>
    </Box>
  );

  return (
    <AuthenticatedRoute>
      <Box sx={{ minHeight: '100vh', bgcolor: '#0B0F19' }}>
        <AppBar
          elevation={0}
          sx={{
            bgcolor: 'rgba(17,24,39,0.92)',
            borderBottom: '1px solid rgba(255,255,255,0.08)',
            width: { md: `calc(100% - ${drawerWidth}px)` },
            ml: { md: `${drawerWidth}px` },
          }}
        >
          <Toolbar>
            <IconButton
              aria-label="Abrir navegacao"
              edge="start"
              onClick={() => setMobileOpen((open) => !open)}
              sx={{ display: { md: 'none' }, mr: 1 }}
            >
              <MenuIcon />
            </IconButton>
            <Box sx={{ flexGrow: 1, minWidth: 0 }}>
              <Typography fontWeight={800} noWrap>
                {navItems.find((item) => pathname.startsWith(item.path))
                  ?.label ?? 'RT Sports Manager'}
              </Typography>
            </Box>
            <Stack
              direction="row"
              spacing={{ xs: 1, sm: 1.5 }}
              alignItems="center"
              sx={{ minWidth: 0 }}
            >
              <Avatar sx={{ width: 32, height: 32, bgcolor: '#CA8A04' }}>
                {name.slice(0, 1).toUpperCase()}
              </Avatar>
              <Box sx={{ display: { xs: 'none', sm: 'block' }, minWidth: 0 }}>
                <Typography fontSize={14} fontWeight={700} noWrap>
                  {name}
                </Typography>
                <Typography color="#9CA3AF" fontSize={12} noWrap>
                  {user?.email}
                </Typography>
              </Box>
              <Button
                aria-label="Sair"
                onClick={handleLogout}
                startIcon={<LogoutIcon />}
                variant="outlined"
                sx={{ minWidth: { xs: 40, sm: 64 }, px: { xs: 1, sm: 2 } }}
              >
                <Box
                  component="span"
                  sx={{ display: { xs: 'none', sm: 'inline' } }}
                >
                  Sair
                </Box>
              </Button>
            </Stack>
          </Toolbar>
        </AppBar>
        <Box
          component="nav"
          sx={{ width: { md: drawerWidth }, flexShrink: { md: 0 } }}
        >
          <Drawer
            ModalProps={{ keepMounted: true }}
            onClose={() => setMobileOpen(false)}
            open={mobileOpen}
            sx={{ display: { xs: 'block', md: 'none' } }}
            variant="temporary"
          >
            {drawer}
          </Drawer>
          <Drawer
            open
            sx={{ display: { xs: 'none', md: 'block' } }}
            variant="permanent"
          >
            {drawer}
          </Drawer>
        </Box>
        <Box
          component="main"
          sx={{ ml: { md: `${drawerWidth}px` }, pt: 10, pb: 5 }}
        >
          <Container maxWidth="xl">{children}</Container>
        </Box>
      </Box>
    </AuthenticatedRoute>
  );
}
