'use client';

import AddIcon from '@mui/icons-material/Add';
import DeleteOutlineIcon from '@mui/icons-material/DeleteOutline';
import EditOutlinedIcon from '@mui/icons-material/EditOutlined';
import InfoOutlinedIcon from '@mui/icons-material/InfoOutlined';
import {
  Alert,
  Box,
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Divider,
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
import {
  buildBankrollMetadataPayload,
  getBankrollEditDraft,
  getBankrollUnitValue,
  hasBankrollEditErrors,
  mergeUpdatedBankroll,
  validateBankrollEditDraft,
  type BankrollEditDraft,
  type BankrollEditErrors,
} from './bankrollEditing';
import { removeDeletedBankroll } from './bankrollDeletion';

export function BankrollsPage() {
  const [bankrolls, setBankrolls] = useState<Bankroll[]>([]);
  const [infoBankroll, setInfoBankroll] = useState<Bankroll | null>(null);
  const [editingBankroll, setEditingBankroll] = useState<Bankroll | null>(null);
  const [deletingBankroll, setDeletingBankroll] = useState<Bankroll | null>(
    null,
  );
  const [editDraft, setEditDraft] = useState<BankrollEditDraft>({
    name: '',
    bookmaker: '',
  });
  const [editErrors, setEditErrors] = useState<BankrollEditErrors>({});
  const [editError, setEditError] = useState<string | null>(null);
  const [deleteError, setDeleteError] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isEditingSubmitting, setIsEditingSubmitting] = useState(false);
  const [deletingBankrollId, setDeletingBankrollId] = useState<number | null>(
    null,
  );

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

  function openEditDialog(bankroll: Bankroll) {
    setInfoBankroll(null);
    setDeletingBankroll(null);
    setDeleteError(null);
    setEditingBankroll(bankroll);
    setEditDraft(getBankrollEditDraft(bankroll));
    setEditErrors({});
    setEditError(null);
    setMessage(null);
  }

  function closeEditDialog() {
    if (isEditingSubmitting) return;
    setEditingBankroll(null);
    setEditDraft({ name: '', bookmaker: '' });
    setEditErrors({});
    setEditError(null);
  }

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
      await createBankroll(payload);
      setMessage('Banca criada.');
      event.currentTarget.reset();
      await load();
    } catch (err) {
      setError(getApiErrorMessage(err));
    } finally {
      setIsSubmitting(false);
    }
  }

  async function handleEditSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!editingBankroll || isEditingSubmitting) return;

    const validationErrors = validateBankrollEditDraft(editDraft);
    setEditErrors(validationErrors);

    if (hasBankrollEditErrors(validationErrors)) {
      return;
    }

    setIsEditingSubmitting(true);
    setEditError(null);
    setError(null);
    setMessage(null);

    try {
      const updated = await updateBankroll(
        editingBankroll.id,
        buildBankrollMetadataPayload(editDraft),
      );
      setBankrolls((current) => mergeUpdatedBankroll(current, updated));
      setInfoBankroll((current) =>
        current?.id === updated.id ? { ...current, ...updated } : current,
      );
      setEditingBankroll(null);
      setMessage('Banca atualizada.');
    } catch (err) {
      setEditError(getApiErrorMessage(err));
    } finally {
      setIsEditingSubmitting(false);
    }
  }

  function openDeleteDialog(bankroll: Bankroll) {
    if (deletingBankrollId !== null) return;
    setInfoBankroll(null);
    setEditingBankroll(null);
    setDeletingBankroll(bankroll);
    setDeleteError(null);
    setError(null);
    setMessage(null);
  }

  function closeDeleteDialog() {
    if (deletingBankrollId !== null) return;
    setDeletingBankroll(null);
    setDeleteError(null);
  }

  async function handleDeleteConfirm() {
    if (!deletingBankroll || deletingBankrollId !== null) return;

    const bankrollId = deletingBankroll.id;
    setDeletingBankrollId(bankrollId);
    setDeleteError(null);
    setError(null);
    setMessage(null);

    try {
      await deleteBankroll(bankrollId);
      setBankrolls((current) => removeDeletedBankroll(current, bankrollId));
      setInfoBankroll((current) =>
        current?.id === bankrollId ? null : current,
      );
      setEditingBankroll((current) =>
        current?.id === bankrollId ? null : current,
      );
      setDeletingBankroll(null);
      setMessage('Banca excluida.');
    } catch (err) {
      const apiErrorMessage = getApiErrorMessage(err);
      setDeleteError(apiErrorMessage);
      setError(apiErrorMessage);
    } finally {
      setDeletingBankrollId(null);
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
            Nova banca
          </Typography>
          <Grid container spacing={2}>
            <Grid size={{ xs: 12, md: 3 }}>
              <TextField
                name="name"
                label="Nome"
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
                fullWidth
              />
            </Grid>
            <Grid size={{ xs: 12, sm: 6, md: 3 }}>
              <TextField
                name="bookmaker"
                label="Bookmaker"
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
              Criar banca
            </Button>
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
                        aria-label="Informacoes da banca"
                        onClick={() => setInfoBankroll(bankroll)}
                      >
                        <InfoOutlinedIcon />
                      </IconButton>
                      <IconButton
                        aria-label="Editar banca"
                        onClick={() => openEditDialog(bankroll)}
                      >
                        <EditOutlinedIcon />
                      </IconButton>
                      <IconButton
                        aria-label="Excluir banca"
                        onClick={() => openDeleteDialog(bankroll)}
                        disabled={deletingBankrollId !== null}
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
      <Dialog
        open={Boolean(infoBankroll)}
        onClose={() => setInfoBankroll(null)}
        fullWidth
        maxWidth="sm"
      >
        <DialogTitle>Informacoes da banca</DialogTitle>
        <DialogContent>
          {infoBankroll ? (
            <Stack spacing={2} sx={{ pt: 1 }}>
              <Box>
                <Typography variant="h6" fontWeight={900}>
                  {infoBankroll.name}
                </Typography>
                <Typography color="text.secondary">
                  {infoBankroll.bookmaker || 'Sem bookmaker'}
                </Typography>
              </Box>
              <Divider />
              <Grid container spacing={2}>
                <InfoField
                  label="Saldo"
                  value={formatCurrency(infoBankroll.balance)}
                />
                <InfoField
                  label="Valor unidade"
                  value={formatCurrency(getBankrollUnitValue(infoBankroll))}
                />
                <InfoField
                  label="Saldo inicial"
                  value={formatCurrency(infoBankroll.initialBalance)}
                />
                <InfoField
                  label="Total depositado"
                  value={formatCurrency(infoBankroll.totalDeposited)}
                />
                <InfoField
                  label="Total sacado"
                  value={formatCurrency(infoBankroll.totalWithdrawn)}
                />
                <InfoField
                  label="Total apostado"
                  value={formatCurrency(infoBankroll.totalStaked)}
                />
                <InfoField
                  label="Total retornado"
                  value={formatCurrency(infoBankroll.totalReturned)}
                />
                {infoBankroll.createdAt ? (
                  <InfoField label="Criada em" value={infoBankroll.createdAt} />
                ) : null}
                {infoBankroll.updatedAt ? (
                  <InfoField
                    label="Atualizada em"
                    value={infoBankroll.updatedAt}
                  />
                ) : null}
              </Grid>
            </Stack>
          ) : null}
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setInfoBankroll(null)}>Fechar</Button>
          {infoBankroll ? (
            <Button onClick={() => openEditDialog(infoBankroll)}>Editar</Button>
          ) : null}
        </DialogActions>
      </Dialog>

      <Dialog
        open={Boolean(editingBankroll)}
        onClose={closeEditDialog}
        fullWidth
        maxWidth="sm"
      >
        <Box component="form" onSubmit={handleEditSubmit}>
          <DialogTitle>Editar banca</DialogTitle>
          <DialogContent>
            <Stack spacing={2} sx={{ pt: 1 }}>
              {editError ? <Alert severity="error">{editError}</Alert> : null}
              <TextField
                name="editName"
                label="Nome"
                value={editDraft.name}
                onChange={(event) =>
                  setEditDraft((current) => ({
                    ...current,
                    name: event.target.value,
                  }))
                }
                error={Boolean(editErrors.name)}
                helperText={editErrors.name}
                required
                disabled={isEditingSubmitting}
                fullWidth
              />
              <TextField
                name="editBookmaker"
                label="Bookmaker"
                value={editDraft.bookmaker}
                onChange={(event) =>
                  setEditDraft((current) => ({
                    ...current,
                    bookmaker: event.target.value,
                  }))
                }
                error={Boolean(editErrors.bookmaker)}
                helperText={editErrors.bookmaker}
                disabled={isEditingSubmitting}
                fullWidth
              />
            </Stack>
          </DialogContent>
          <DialogActions>
            <Button
              type="button"
              color="inherit"
              onClick={closeEditDialog}
              disabled={isEditingSubmitting}
            >
              Cancelar
            </Button>
            <Button
              type="submit"
              variant="contained"
              disabled={isEditingSubmitting}
            >
              {isEditingSubmitting ? 'Salvando...' : 'Salvar alteracoes'}
            </Button>
          </DialogActions>
        </Box>
      </Dialog>

      <Dialog
        open={Boolean(deletingBankroll)}
        onClose={closeDeleteDialog}
        fullWidth
        maxWidth="xs"
      >
        <DialogTitle>Excluir banca</DialogTitle>
        <DialogContent>
          <Stack spacing={2} sx={{ pt: 1 }}>
            {deleteError ? <Alert severity="error">{deleteError}</Alert> : null}
            <Typography>
              Tem certeza que deseja excluir a banca{' '}
              <Box component="span" fontWeight={900}>
                {deletingBankroll?.name}
              </Box>
              ?
            </Typography>
            <Typography color="text.secondary" fontSize={14}>
              Esta acao remove a banca da sua lista apos confirmacao da API.
            </Typography>
          </Stack>
        </DialogContent>
        <DialogActions>
          <Button
            type="button"
            color="inherit"
            onClick={closeDeleteDialog}
            disabled={deletingBankrollId !== null}
          >
            Cancelar
          </Button>
          <Button
            type="button"
            color="error"
            variant="contained"
            onClick={handleDeleteConfirm}
            disabled={deletingBankrollId !== null}
          >
            {deletingBankrollId !== null ? 'Excluindo...' : 'Excluir banca'}
          </Button>
        </DialogActions>
      </Dialog>
    </Stack>
  );
}

function InfoField({ label, value }: { label: string; value: string }) {
  return (
    <Grid size={{ xs: 12, sm: 6 }}>
      <Typography color="text.secondary" fontSize={13}>
        {label}
      </Typography>
      <Typography fontWeight={800} sx={{ wordBreak: 'break-word' }}>
        {value}
      </Typography>
    </Grid>
  );
}
