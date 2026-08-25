'use client';

import AddIcon from '@mui/icons-material/Add';
import DeleteOutlineIcon from '@mui/icons-material/DeleteOutline';
import EditOutlinedIcon from '@mui/icons-material/EditOutlined';
import {
  Alert,
  Box,
  Button,
  Grid,
  IconButton,
  Paper,
  Stack,
  TextField,
  Typography,
} from '@mui/material';
import Link from 'next/link';
import { FormEvent, useEffect, useState } from 'react';
import {
  createBankroll,
  deleteBankroll,
  listBankrolls,
  updateBankroll,
  type Bankroll,
} from '../../lib/api/bankrolls';
import { getApiErrorMessage } from '../../lib/api/errors';
import { formatCurrency } from '../../lib/format/currency';
import { EmptyBlock, ErrorBlock, LoadingBlock } from '../common/StateBlock';

export function BankrollsPage() {
  const [bankrolls, setBankrolls] = useState<Bankroll[]>([]);
  const [editing, setEditing] = useState<Bankroll | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function load() {
    const data = await listBankrolls();
    setBankrolls(data);
  }

  useEffect(() => {
    let active = true;
    setIsLoading(true);
    load()
      .catch((err) => {
        if (active) setError(getApiErrorMessage(err));
      })
      .finally(() => {
        if (active) setIsLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setIsSubmitting(true);
    setError(null);
    setMessage(null);
    const data = new FormData(event.currentTarget);
    const payload = {
      name: String(data.get('name') ?? ''),
      balance: Number(data.get('balance') ?? 0),
      unidValue: Number(data.get('unidValue') ?? 0),
      bookmaker: String(data.get('bookmaker') ?? '') || undefined,
      initialBalance: Number(
        data.get('initialBalance') || data.get('balance') || 0,
      ),
    };

    try {
      if (editing) {
        await updateBankroll(editing.id, payload);
        setMessage('Banca atualizada.');
      } else {
        await createBankroll(payload);
        setMessage('Banca criada.');
      }
      event.currentTarget.reset();
      setEditing(null);
      await load();
    } catch (err) {
      setError(getApiErrorMessage(err));
    } finally {
      setIsSubmitting(false);
    }
  }

  async function handleDelete(bankroll: Bankroll) {
    if (!window.confirm(`Excluir a banca "${bankroll.name}"?`)) return;
    setIsSubmitting(true);
    setError(null);
    setMessage(null);

    try {
      await deleteBankroll(bankroll.id);
      setMessage('Banca excluida.');
      await load();
    } catch (err) {
      setError(getApiErrorMessage(err));
    } finally {
      setIsSubmitting(false);
    }
  }

  if (isLoading) return <LoadingBlock label="Carregando bancas..." />;
  if (error && bankrolls.length === 0) return <ErrorBlock message={error} />;

  return (
    <Stack spacing={3}>
      <Stack spacing={0.5}>
        <Typography component="h1" variant="h4" fontWeight={900}>
          Bankrolls
        </Typography>
        <Typography color="text.secondary">
          Crie e mantenha suas bancas de usuario.
        </Typography>
      </Stack>
      {message ? <Alert severity="success">{message}</Alert> : null}
      {error ? <Alert severity="error">{error}</Alert> : null}

      <Paper
        component="form"
        onSubmit={handleSubmit}
        sx={{ p: 2.5, borderRadius: 2 }}
      >
        <Stack spacing={2}>
          <Typography variant="h6" fontWeight={900}>
            {editing ? 'Editar banca' : 'Nova banca'}
          </Typography>
          <Grid container spacing={2}>
            <Grid size={{ xs: 12, md: 3 }}>
              <TextField
                name="name"
                label="Nome"
                defaultValue={editing?.name ?? ''}
                required
                fullWidth
              />
            </Grid>
            <Grid size={{ xs: 12, sm: 6, md: 2 }}>
              <TextField
                name="balance"
                label="Saldo"
                type="number"
                inputProps={{ step: '0.01' }}
                defaultValue={editing?.balance ?? ''}
                required
                fullWidth
              />
            </Grid>
            <Grid size={{ xs: 12, sm: 6, md: 2 }}>
              <TextField
                name="unidValue"
                label="Valor unidade"
                type="number"
                inputProps={{ step: '0.01' }}
                defaultValue={editing?.unidValue ?? editing?.unitValue ?? ''}
                required
                fullWidth
              />
            </Grid>
            <Grid size={{ xs: 12, sm: 6, md: 2 }}>
              <TextField
                name="initialBalance"
                label="Saldo inicial"
                type="number"
                inputProps={{ step: '0.01' }}
                defaultValue={editing?.initialBalance ?? ''}
                fullWidth
              />
            </Grid>
            <Grid size={{ xs: 12, sm: 6, md: 3 }}>
              <TextField
                name="bookmaker"
                label="Bookmaker"
                defaultValue={editing?.bookmaker ?? ''}
                fullWidth
              />
            </Grid>
          </Grid>
          <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1}>
            <Button
              startIcon={<AddIcon />}
              type="submit"
              variant="contained"
              disabled={isSubmitting}
            >
              {editing ? 'Salvar alteracoes' : 'Criar banca'}
            </Button>
            {editing ? (
              <Button
                type="button"
                color="inherit"
                onClick={() => setEditing(null)}
              >
                Cancelar edicao
              </Button>
            ) : null}
          </Stack>
        </Stack>
      </Paper>

      {bankrolls.length === 0 ? (
        <EmptyBlock
          title="Nenhuma banca criada"
          action="Use o formulario para criar sua primeira banca."
        />
      ) : (
        <Grid container spacing={2}>
          {bankrolls.map((bankroll) => (
            <Grid key={bankroll.id} size={{ xs: 12, md: 6, xl: 4 }}>
              <Paper sx={{ p: 2, borderRadius: 2, height: '100%' }}>
                <Stack spacing={2}>
                  <Stack
                    direction="row"
                    justifyContent="space-between"
                    spacing={2}
                  >
                    <Box sx={{ minWidth: 0 }}>
                      <Typography
                        variant="h6"
                        fontWeight={900}
                        sx={{ wordBreak: 'break-word' }}
                      >
                        {bankroll.name}
                      </Typography>
                      <Typography color="text.secondary" fontSize={13}>
                        {bankroll.bookmaker || 'Sem bookmaker'}
                      </Typography>
                    </Box>
                    <Stack direction="row" spacing={0.5}>
                      <IconButton
                        aria-label="Editar banca"
                        onClick={() => setEditing(bankroll)}
                      >
                        <EditOutlinedIcon />
                      </IconButton>
                      <IconButton
                        aria-label="Excluir banca"
                        onClick={() => handleDelete(bankroll)}
                        disabled={isSubmitting}
                      >
                        <DeleteOutlineIcon />
                      </IconButton>
                    </Stack>
                  </Stack>
                  <Typography variant="h5" fontWeight={900}>
                    {formatCurrency(bankroll.balance)}
                  </Typography>
                  <Stack direction="row" spacing={1} flexWrap="wrap">
                    <Button
                      component={Link}
                      href={`/bankrolls/${bankroll.id}`}
                      variant="outlined"
                      size="small"
                    >
                      Detalhes
                    </Button>
                    <Button
                      component={Link}
                      href={`/events/new?bankrollId=${bankroll.id}`}
                      size="small"
                    >
                      Novo evento
                    </Button>
                  </Stack>
                </Stack>
              </Paper>
            </Grid>
          ))}
        </Grid>
      )}
    </Stack>
  );
}
