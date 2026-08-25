'use client';

import DeleteOutlineIcon from '@mui/icons-material/DeleteOutline';
import UploadFileIcon from '@mui/icons-material/UploadFile';
import {
  Alert,
  Avatar,
  Button,
  Grid,
  Paper,
  Stack,
  TextField,
  Typography,
} from '@mui/material';
import { FormEvent, useEffect, useState } from 'react';
import { deleteAvatar, getAvatar, uploadAvatar } from '../../lib/api/avatar';
import {
  getMyClientData,
  upsertClientData,
  type ClientData,
} from '../../lib/api/clientData';
import { getApiErrorMessage } from '../../lib/api/errors';
import { updateUser } from '../../lib/api/users';
import { ApiError } from '../../lib/api/client';
import { useAuth } from '../providers/AuthProvider';
import { ErrorBlock, LoadingBlock } from '../common/StateBlock';

export function ProfilePage() {
  const { user, refreshSession } = useAuth();
  const [clientData, setClientData] = useState<ClientData | null>(null);
  const [avatarUrl, setAvatarUrl] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    let active = true;

    async function load() {
      try {
        setIsLoading(true);
        setError(null);
        const [dataResult, avatarResult] = await Promise.allSettled([
          getMyClientData(),
          getAvatar(),
        ]);

        if (!active) return;

        if (dataResult.status === 'fulfilled') {
          setClientData(dataResult.value);
        } else if (
          !(
            dataResult.reason instanceof ApiError &&
            dataResult.reason.status === 404
          )
        ) {
          setError(getApiErrorMessage(dataResult.reason));
        }

        if (avatarResult.status === 'fulfilled') {
          setAvatarUrl(avatarResult.value.url);
        }
      } finally {
        if (active) setIsLoading(false);
      }
    }

    void load();
    return () => {
      active = false;
    };
  }, []);

  async function handleBasicSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!user?.id) return;
    setIsSubmitting(true);
    setError(null);
    setMessage(null);
    const data = new FormData(event.currentTarget);
    const password = String(data.get('password') ?? '');

    try {
      await updateUser(user.id, {
        firstname: String(data.get('firstname') ?? ''),
        lastname: String(data.get('lastname') ?? ''),
        nickname: String(data.get('nickname') ?? ''),
        ...(password ? { password } : {}),
      });
      await refreshSession();
      setMessage('Dados de usuario atualizados.');
    } catch (err) {
      setError(getApiErrorMessage(err));
    } finally {
      setIsSubmitting(false);
    }
  }

  async function handleClientDataSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!user?.id) return;
    setIsSubmitting(true);
    setError(null);
    setMessage(null);

    const data = new FormData(event.currentTarget);
    const payload = {
      gender: String(data.get('gender') ?? ''),
      cpf: String(data.get('cpf') ?? ''),
      phone: String(data.get('phone') ?? ''),
      image: avatarUrl ?? clientData?.image ?? '',
      userId: user.id,
      address: {
        direction: String(data.get('direction') ?? ''),
        houseNumber: String(data.get('houseNumber') ?? ''),
        neighborhood: String(data.get('neighborhood') ?? ''),
        city: String(data.get('city') ?? ''),
        state: String(data.get('state') ?? ''),
        country: String(data.get('country') ?? 'Brasil'),
      },
    };

    try {
      const updated = await upsertClientData(payload);
      setClientData(updated);
      setMessage('Dados complementares salvos.');
    } catch (err) {
      setError(getApiErrorMessage(err));
    } finally {
      setIsSubmitting(false);
    }
  }

  async function handleAvatarChange(
    event: React.ChangeEvent<HTMLInputElement>,
  ) {
    const file = event.target.files?.[0];
    if (!file) return;
    setIsSubmitting(true);
    setError(null);
    setMessage(null);

    try {
      const response = await uploadAvatar(file);
      setAvatarUrl(response.url);
      setMessage('Avatar atualizado.');
    } catch (err) {
      setError(getApiErrorMessage(err));
    } finally {
      setIsSubmitting(false);
    }
  }

  async function handleDeleteAvatar() {
    setIsSubmitting(true);
    setError(null);
    setMessage(null);

    try {
      await deleteAvatar();
      setAvatarUrl(null);
      setMessage('Avatar removido.');
    } catch (err) {
      setError(getApiErrorMessage(err));
    } finally {
      setIsSubmitting(false);
    }
  }

  if (isLoading) return <LoadingBlock label="Carregando perfil..." />;
  if (!user) return <ErrorBlock message="Sessao indisponivel." />;

  return (
    <Stack spacing={3}>
      <Stack spacing={0.5}>
        <Typography component="h1" variant="h4" fontWeight={900}>
          Perfil
        </Typography>
        <Typography color="text.secondary">
          Atualize seus dados de usuario e informacoes complementares.
        </Typography>
      </Stack>
      {message ? <Alert severity="success">{message}</Alert> : null}
      {error ? <Alert severity="error">{error}</Alert> : null}

      <Grid container spacing={2}>
        <Grid size={{ xs: 12, md: 4 }}>
          <Paper sx={{ p: 2.5, borderRadius: 2 }}>
            <Stack spacing={2} alignItems="center">
              <Avatar
                src={avatarUrl ?? undefined}
                sx={{
                  width: 112,
                  height: 112,
                  bgcolor: '#CA8A04',
                  fontSize: 38,
                }}
              >
                {(user.firstname || user.email).slice(0, 1).toUpperCase()}
              </Avatar>
              <Button
                component="label"
                startIcon={<UploadFileIcon />}
                variant="contained"
                fullWidth
                disabled={isSubmitting}
              >
                Enviar avatar
                <input
                  hidden
                  type="file"
                  accept="image/*"
                  onChange={handleAvatarChange}
                />
              </Button>
              <Button
                startIcon={<DeleteOutlineIcon />}
                color="inherit"
                onClick={handleDeleteAvatar}
                disabled={isSubmitting || !avatarUrl}
                fullWidth
              >
                Remover avatar
              </Button>
            </Stack>
          </Paper>
        </Grid>
        <Grid size={{ xs: 12, md: 8 }}>
          <Paper
            component="form"
            onSubmit={handleBasicSubmit}
            sx={{ p: 2.5, borderRadius: 2 }}
          >
            <Stack spacing={2}>
              <Typography variant="h6" fontWeight={900}>
                Dados basicos
              </Typography>
              <Grid container spacing={2}>
                <Grid size={{ xs: 12, sm: 6 }}>
                  <TextField
                    name="firstname"
                    label="Nome"
                    defaultValue={user.firstname ?? ''}
                    fullWidth
                  />
                </Grid>
                <Grid size={{ xs: 12, sm: 6 }}>
                  <TextField
                    name="lastname"
                    label="Sobrenome"
                    defaultValue={user.lastname ?? ''}
                    fullWidth
                  />
                </Grid>
                <Grid size={{ xs: 12, sm: 6 }}>
                  <TextField
                    name="nickname"
                    label="Apelido"
                    defaultValue={user.nickname ?? ''}
                    fullWidth
                  />
                </Grid>
                <Grid size={{ xs: 12, sm: 6 }}>
                  <TextField
                    name="password"
                    label="Nova senha"
                    type="password"
                    inputProps={{ minLength: 6, maxLength: 50 }}
                    fullWidth
                  />
                </Grid>
              </Grid>
              <Button
                type="submit"
                variant="contained"
                disabled={isSubmitting}
                sx={{ alignSelf: 'flex-start' }}
              >
                Salvar dados basicos
              </Button>
            </Stack>
          </Paper>
        </Grid>
      </Grid>

      <Paper
        component="form"
        onSubmit={handleClientDataSubmit}
        sx={{ p: 2.5, borderRadius: 2 }}
      >
        <Stack spacing={2}>
          <Typography variant="h6" fontWeight={900}>
            Dados complementares
          </Typography>
          <Grid container spacing={2}>
            <Grid size={{ xs: 12, sm: 4 }}>
              <TextField
                name="gender"
                label="Genero"
                defaultValue={clientData?.gender ?? ''}
                fullWidth
              />
            </Grid>
            <Grid size={{ xs: 12, sm: 4 }}>
              <TextField
                name="cpf"
                label="CPF"
                defaultValue={clientData?.cpf ?? ''}
                fullWidth
              />
            </Grid>
            <Grid size={{ xs: 12, sm: 4 }}>
              <TextField
                name="phone"
                label="Telefone"
                defaultValue={clientData?.phone ?? ''}
                fullWidth
              />
            </Grid>
            <Grid size={{ xs: 12, sm: 6 }}>
              <TextField
                name="direction"
                label="Endereco"
                defaultValue={clientData?.address?.direction ?? ''}
                fullWidth
              />
            </Grid>
            <Grid size={{ xs: 12, sm: 3 }}>
              <TextField
                name="houseNumber"
                label="Numero"
                defaultValue={clientData?.address?.houseNumber ?? ''}
                fullWidth
              />
            </Grid>
            <Grid size={{ xs: 12, sm: 3 }}>
              <TextField
                name="neighborhood"
                label="Bairro"
                defaultValue={clientData?.address?.neighborhood ?? ''}
                fullWidth
              />
            </Grid>
            <Grid size={{ xs: 12, sm: 3 }}>
              <TextField
                name="city"
                label="Cidade"
                defaultValue={clientData?.address?.city ?? ''}
                fullWidth
              />
            </Grid>
            <Grid size={{ xs: 12, sm: 3 }}>
              <TextField
                name="state"
                label="Estado"
                defaultValue={clientData?.address?.state ?? ''}
                fullWidth
              />
            </Grid>
            <Grid size={{ xs: 12, sm: 3 }}>
              <TextField
                name="country"
                label="Pais"
                defaultValue={clientData?.address?.country ?? 'Brasil'}
                fullWidth
              />
            </Grid>
          </Grid>
          <Button
            type="submit"
            variant="contained"
            disabled={isSubmitting}
            sx={{ alignSelf: 'flex-start' }}
          >
            Salvar dados complementares
          </Button>
        </Stack>
      </Paper>
    </Stack>
  );
}
