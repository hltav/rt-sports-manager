"use client";

import DeleteOutlineIcon from "@mui/icons-material/DeleteOutline";
import EditOutlinedIcon from "@mui/icons-material/EditOutlined";
import RefreshIcon from "@mui/icons-material/Refresh";
import SearchIcon from "@mui/icons-material/Search";
import BlockIcon from "@mui/icons-material/Block";
import {
  Alert,
  Avatar,
  Box,
  Button,
  Chip,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  FormControl,
  InputLabel,
  MenuItem,
  Paper,
  Select,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  TextField,
  Typography,
} from "@mui/material";
import { FormEvent, useEffect, useMemo, useState } from "react";

import { RoleGate } from "../auth/RoleGate";
import { useAuth } from "../providers/AuthProvider";
import {
  changeAdminUserRole,
  deleteAdminUser,
  findAdminUserByEmail,
  listAdminUsers,
  suspendAdminUser,
  updateAdminUser,
  type AdminManagedUser,
  type UpdateAdminUserPayload,
} from "../../lib/api/admin/users";
import { getApiErrorMessage } from "../../lib/api/errors";
import { canAccessUsers, canChangeUserRole } from "../../lib/auth/roles";
import type { AdminRole } from "../../lib/auth/types";

const ROLE_OPTIONS: AdminRole[] = ["USER", "TEST_USER", "SUPPORT", "ADMIN", "SUPER_ADMIN"];

function getUserName(user: AdminManagedUser): string {
  const name = [user.firstname, user.lastname].filter(Boolean).join(" ").trim();
  return name || user.nickname || user.email;
}

function toUpdatePayload(user: AdminManagedUser): UpdateAdminUserPayload {
  return {
    firstname: user.firstname ?? "",
    lastname: user.lastname ?? "",
    nickname: user.nickname ?? "",
  };
}

export function UsersPage() {
  const { role } = useAuth();
  const [users, setUsers] = useState<AdminManagedUser[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isMutating, setIsMutating] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [searchEmail, setSearchEmail] = useState("");
  const [selectedUser, setSelectedUser] = useState<AdminManagedUser | null>(null);
  const [editValues, setEditValues] = useState<UpdateAdminUserPayload>({
    firstname: "",
    lastname: "",
    nickname: "",
  });
  const [roleDialogUser, setRoleDialogUser] = useState<AdminManagedUser | null>(null);
  const [nextRole, setNextRole] = useState<AdminRole>("USER");
  const [deleteTarget, setDeleteTarget] = useState<AdminManagedUser | null>(null);

  const canMutateUsers = canChangeUserRole(role);

  async function loadUsers() {
    try {
      setIsLoading(true);
      setError(null);
      const data = await listAdminUsers();
      setUsers(data);
    } catch (err) {
      setError(getApiErrorMessage(err));
    } finally {
      setIsLoading(false);
    }
  }

  useEffect(() => {
    void loadUsers();
  }, []);

  async function handleSearch(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const email = searchEmail.trim();
    if (!email) {
      await loadUsers();
      return;
    }

    try {
      setIsLoading(true);
      setError(null);
      const user = await findAdminUserByEmail(email);
      setUsers([user]);
    } catch (err) {
      setUsers([]);
      setError(getApiErrorMessage(err));
    } finally {
      setIsLoading(false);
    }
  }

  function openEdit(user: AdminManagedUser) {
    setSelectedUser(user);
    setEditValues(toUpdatePayload(user));
  }

  async function saveEdit() {
    if (!selectedUser) return;

    try {
      setIsMutating(true);
      setError(null);
      const updated = await updateAdminUser(selectedUser.id, editValues);
      setUsers((current) => current.map((user) => (user.id === updated.id ? updated : user)));
      setSelectedUser(null);
      setNotice("Usuario atualizado.");
    } catch (err) {
      setError(getApiErrorMessage(err));
    } finally {
      setIsMutating(false);
    }
  }

  async function suspendUser(user: AdminManagedUser) {
    try {
      setIsMutating(true);
      setError(null);
      const updated = await suspendAdminUser(user.id);
      setUsers((current) =>
        current.map((item) =>
          item.id === user.id ? { ...item, ...updated, isActive: updated.isActive ?? false } : item,
        ),
      );
      setNotice("Usuario suspenso.");
    } catch (err) {
      setError(getApiErrorMessage(err));
    } finally {
      setIsMutating(false);
    }
  }

  function openRoleDialog(user: AdminManagedUser) {
    setRoleDialogUser(user);
    setNextRole(user.role ?? "USER");
  }

  async function saveRole() {
    if (!roleDialogUser) return;

    try {
      setIsMutating(true);
      setError(null);
      const updated = await changeAdminUserRole(roleDialogUser.id, nextRole);
      setUsers((current) => current.map((user) => (user.id === roleDialogUser.id ? updated : user)));
      setRoleDialogUser(null);
      setNotice("Role atualizada.");
    } catch (err) {
      setError(getApiErrorMessage(err));
    } finally {
      setIsMutating(false);
    }
  }

  async function confirmDelete() {
    if (!deleteTarget) return;

    try {
      setIsMutating(true);
      setError(null);
      await deleteAdminUser(deleteTarget.id);
      setUsers((current) => current.filter((user) => user.id !== deleteTarget.id));
      setDeleteTarget(null);
      setNotice("Usuario excluido.");
    } catch (err) {
      setError(getApiErrorMessage(err));
    } finally {
      setIsMutating(false);
    }
  }

  const totalLabel = useMemo(() => {
    if (isLoading) return "Carregando";
    return users.length === 1 ? "1 usuario" : `${users.length} usuarios`;
  }, [isLoading, users.length]);

  return (
    <RoleGate allow={canAccessUsers} message="Gestao de usuarios exige role ADMIN ou SUPER_ADMIN.">
      <Stack spacing={3}>
        <Box>
          <Typography color="secondary" fontSize={12} fontWeight={800} textTransform="uppercase">
            Administracao
          </Typography>
          <Typography component="h1" variant="h4" fontWeight={900}>
            Usuarios
          </Typography>
          <Typography color="text.secondary">
            Listagem e operacoes administrativas usando os contratos atuais da API.
          </Typography>
        </Box>

        {error && <Alert severity="error">{error}</Alert>}
        {notice && <Alert onClose={() => setNotice(null)} severity="success">{notice}</Alert>}

        <Paper className="toolbar-panel" component="form" onSubmit={handleSearch} variant="outlined">
          <Stack direction={{ xs: "column", md: "row" }} spacing={2}>
            <TextField
              fullWidth
              label="Buscar por email"
              onChange={(event) => setSearchEmail(event.target.value)}
              placeholder="usuario@exemplo.com"
              type="email"
              value={searchEmail}
            />
            <Button disabled={isLoading} startIcon={<SearchIcon />} type="submit" variant="contained">
              Buscar
            </Button>
            <Button disabled={isLoading} onClick={loadUsers} startIcon={<RefreshIcon />} variant="outlined">
              Recarregar
            </Button>
          </Stack>
        </Paper>

        <Paper className="toolbar-panel" variant="outlined">
          <Stack direction="row" justifyContent="space-between" spacing={2}>
            <Typography fontWeight={800}>{totalLabel}</Typography>
            <Chip color={canMutateUsers ? "success" : "default"} label={canMutateUsers ? "Acoes habilitadas" : "Somente leitura"} />
          </Stack>
        </Paper>

        <TableContainer component={Paper} variant="outlined">
          <Table>
            <TableHead>
              <TableRow>
                <TableCell>ID</TableCell>
                <TableCell>Usuario</TableCell>
                <TableCell>Role</TableCell>
                <TableCell>Status</TableCell>
                <TableCell align="right">Acoes</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {isLoading ? (
                <TableRow>
                  <TableCell colSpan={5}>Carregando usuarios...</TableCell>
                </TableRow>
              ) : users.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={5}>Nenhum usuario encontrado.</TableCell>
                </TableRow>
              ) : (
                users.map((user) => (
                  <TableRow key={user.id}>
                    <TableCell>{user.id}</TableCell>
                    <TableCell>
                      <Stack alignItems="center" direction="row" spacing={1.5}>
                        <Avatar src={user.clientData?.image ?? undefined}>
                          {getUserName(user).slice(0, 1).toUpperCase()}
                        </Avatar>
                        <Box>
                          <Typography fontWeight={800}>{getUserName(user)}</Typography>
                          <Typography color="text.secondary" fontSize={13}>{user.email}</Typography>
                        </Box>
                      </Stack>
                    </TableCell>
                    <TableCell><Chip label={user.role ?? "UNKNOWN"} size="small" /></TableCell>
                    <TableCell>
                      <Chip
                        color={user.isActive === false ? "warning" : "success"}
                        label={user.isActive === false ? "Suspenso" : "Ativo"}
                        size="small"
                        variant="outlined"
                      />
                    </TableCell>
                    <TableCell align="right">
                      <Stack direction="row" justifyContent="flex-end" spacing={1}>
                        <Button disabled={isMutating || !canMutateUsers} onClick={() => openEdit(user)} size="small" startIcon={<EditOutlinedIcon />}>
                          Editar
                        </Button>
                        <Button disabled={isMutating || !canMutateUsers} onClick={() => suspendUser(user)} size="small" startIcon={<BlockIcon />}>
                          Suspender
                        </Button>
                        <Button disabled={isMutating || !canMutateUsers} onClick={() => openRoleDialog(user)} size="small">
                          Role
                        </Button>
                        <Button color="error" disabled={isMutating || !canMutateUsers} onClick={() => setDeleteTarget(user)} size="small" startIcon={<DeleteOutlineIcon />}>
                          Excluir
                        </Button>
                      </Stack>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </TableContainer>

        <Dialog fullWidth maxWidth="sm" onClose={() => setSelectedUser(null)} open={Boolean(selectedUser)}>
          <DialogTitle>Editar usuario</DialogTitle>
          <DialogContent>
            <Stack spacing={2} sx={{ pt: 1 }}>
              <TextField label="Nome" onChange={(event) => setEditValues((value) => ({ ...value, firstname: event.target.value }))} value={editValues.firstname ?? ""} />
              <TextField label="Sobrenome" onChange={(event) => setEditValues((value) => ({ ...value, lastname: event.target.value }))} value={editValues.lastname ?? ""} />
              <TextField label="Apelido" onChange={(event) => setEditValues((value) => ({ ...value, nickname: event.target.value }))} value={editValues.nickname ?? ""} />
            </Stack>
          </DialogContent>
          <DialogActions>
            <Button onClick={() => setSelectedUser(null)}>Cancelar</Button>
            <Button disabled={isMutating} onClick={saveEdit} variant="contained">Salvar</Button>
          </DialogActions>
        </Dialog>

        <Dialog fullWidth maxWidth="xs" onClose={() => setRoleDialogUser(null)} open={Boolean(roleDialogUser)}>
          <DialogTitle>Alterar role</DialogTitle>
          <DialogContent>
            <FormControl fullWidth sx={{ mt: 1 }}>
              <InputLabel id="role-select-label">Role</InputLabel>
              <Select label="Role" labelId="role-select-label" onChange={(event) => setNextRole(event.target.value as AdminRole)} value={nextRole}>
                {ROLE_OPTIONS.map((option) => (
                  <MenuItem key={option} value={option}>{option}</MenuItem>
                ))}
              </Select>
            </FormControl>
          </DialogContent>
          <DialogActions>
            <Button onClick={() => setRoleDialogUser(null)}>Cancelar</Button>
            <Button disabled={isMutating} onClick={saveRole} variant="contained">Alterar</Button>
          </DialogActions>
        </Dialog>

        <Dialog onClose={() => setDeleteTarget(null)} open={Boolean(deleteTarget)}>
          <DialogTitle>Excluir usuario?</DialogTitle>
          <DialogContent>
            <Typography>
              Esta acao solicita a exclusao de {deleteTarget?.email}. O backend validara se a operacao e permitida.
            </Typography>
          </DialogContent>
          <DialogActions>
            <Button onClick={() => setDeleteTarget(null)}>Cancelar</Button>
            <Button color="error" disabled={isMutating} onClick={confirmDelete} variant="contained">Excluir</Button>
          </DialogActions>
        </Dialog>
      </Stack>
    </RoleGate>
  );
}
