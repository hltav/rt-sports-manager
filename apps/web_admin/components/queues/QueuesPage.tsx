"use client";

import DeleteOutlineIcon from "@mui/icons-material/DeleteOutline";
import PlayArrowIcon from "@mui/icons-material/PlayArrow";
import RefreshIcon from "@mui/icons-material/Refresh";
import ReplayIcon from "@mui/icons-material/Replay";
import StopIcon from "@mui/icons-material/Stop";
import {
  Alert,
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
  Typography,
} from "@mui/material";
import { useEffect, useMemo, useState } from "react";

import { RoleGate } from "../auth/RoleGate";
import {
  ADMIN_JOB_STATUSES,
  ADMIN_QUEUE_NAMES,
  SNAPSHOT_JOB_TYPES,
  getQueueJobs,
  getQueueOverview,
  pauseQueue,
  removeQueueJob,
  resumeQueue,
  retryQueueJob,
  runSnapshotJob,
  type AdminJobStatus,
  type AdminQueueName,
  type QueueOverview,
  type SerializedJob,
  type SnapshotJobType,
} from "../../lib/api/admin/queues";
import { getApiErrorMessage } from "../../lib/api/errors";
import { canAccessQueues } from "../../lib/auth/roles";

const queueLabels: Record<AdminQueueName, string> = {
  frequent: "Frequente",
  linking: "Vinculacao",
  heavy: "Pesada",
  sync: "Sincronizacao",
};

export function QueuesPage() {
  const [overview, setOverview] = useState<QueueOverview | null>(null);
  const [jobs, setJobs] = useState<SerializedJob[]>([]);
  const [selectedQueue, setSelectedQueue] = useState<AdminQueueName>("frequent");
  const [selectedStatus, setSelectedStatus] = useState<AdminJobStatus>("waiting");
  const [selectedSnapshot, setSelectedSnapshot] = useState<SnapshotJobType>("daily");
  const [isLoading, setIsLoading] = useState(true);
  const [isMutating, setIsMutating] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [removeTarget, setRemoveTarget] = useState<{
    job: SerializedJob;
    queue: AdminQueueName;
  } | null>(null);

  async function loadOverview() {
    const data = await getQueueOverview();
    setOverview(data);
  }

  async function loadJobs() {
    const data = await getQueueJobs({ queue: selectedQueue, status: selectedStatus, limit: 20 });
    setJobs(data);
  }

  async function loadAll() {
    try {
      setIsLoading(true);
      setError(null);
      await Promise.all([loadOverview(), loadJobs()]);
    } catch (err) {
      setError(getApiErrorMessage(err));
    } finally {
      setIsLoading(false);
    }
  }

  useEffect(() => {
    void loadAll();
  }, [selectedQueue, selectedStatus]);

  async function executeAction(action: () => Promise<unknown>, success: string) {
    try {
      setIsMutating(true);
      setError(null);
      await action();
      await loadAll();
      setNotice(success);
    } catch (err) {
      setError(getApiErrorMessage(err));
    } finally {
      setIsMutating(false);
    }
  }

  async function confirmRemoveJob() {
    if (!removeTarget) return;

    await executeAction(
      () => removeQueueJob(removeTarget.queue, removeTarget.job.id),
      "Job removido.",
    );
    setRemoveTarget(null);
  }

  const selectedCounts = useMemo(() => overview?.[selectedQueue] ?? null, [overview, selectedQueue]);

  return (
    <RoleGate allow={canAccessQueues} message="Queues e jobs exigem role SUPER_ADMIN.">
      <Stack spacing={3}>
        <Stack direction={{ xs: "column", md: "row" }} justifyContent="space-between" spacing={2}>
          <Box>
            <Typography color="secondary" fontSize={12} fontWeight={800} textTransform="uppercase">
              Operacao
            </Typography>
            <Typography component="h1" variant="h4" fontWeight={900}>
              Queues e jobs
            </Typography>
            <Typography color="text.secondary">
              Overview, listagem e operacoes com contratos atuais de filas.
            </Typography>
          </Box>
          <Button disabled={isLoading} onClick={loadAll} startIcon={<RefreshIcon />} variant="contained">
            Recarregar
          </Button>
        </Stack>

        {error && <Alert severity="error">{error}</Alert>}
        {notice && <Alert onClose={() => setNotice(null)} severity="success">{notice}</Alert>}
        {isLoading && <Alert severity="info">Carregando filas...</Alert>}

        <Box className="metric-grid">
          {ADMIN_QUEUE_NAMES.map((queue) => {
            const stats = overview?.[queue];
            return (
              <Paper className="metric-card" key={queue} variant="outlined">
                <Typography color="text.secondary" fontSize={13}>{queueLabels[queue]}</Typography>
                <Typography variant="h5" fontWeight={900}>{stats?.waiting ?? 0} waiting</Typography>
                <Typography color="text.secondary">Active: {stats?.active ?? 0}</Typography>
                <Typography color="text.secondary">Failed: {stats?.failed ?? 0}</Typography>
                <Typography color="text.secondary">Completed: {stats?.completed ?? 0}</Typography>
              </Paper>
            );
          })}
        </Box>

        <Paper className="toolbar-panel" variant="outlined">
          <Stack direction={{ xs: "column", md: "row" }} spacing={2}>
            <FormControl fullWidth>
              <InputLabel id="queue-label">Fila</InputLabel>
              <Select label="Fila" labelId="queue-label" onChange={(event) => setSelectedQueue(event.target.value as AdminQueueName)} value={selectedQueue}>
                {ADMIN_QUEUE_NAMES.map((queue) => (
                  <MenuItem key={queue} value={queue}>{queueLabels[queue]}</MenuItem>
                ))}
              </Select>
            </FormControl>

            <FormControl fullWidth>
              <InputLabel id="status-label">Status</InputLabel>
              <Select label="Status" labelId="status-label" onChange={(event) => setSelectedStatus(event.target.value as AdminJobStatus)} value={selectedStatus}>
                {ADMIN_JOB_STATUSES.map((status) => (
                  <MenuItem key={status} value={status}>{status}</MenuItem>
                ))}
              </Select>
            </FormControl>

            <Button disabled={isMutating} onClick={() => executeAction(() => pauseQueue(selectedQueue), "Fila pausada.")} startIcon={<StopIcon />} variant="outlined">
              Pausar
            </Button>
            <Button disabled={isMutating} onClick={() => executeAction(() => resumeQueue(selectedQueue), "Fila retomada.")} startIcon={<PlayArrowIcon />} variant="outlined">
              Retomar
            </Button>
          </Stack>
        </Paper>

        <Paper className="toolbar-panel" variant="outlined">
          <Stack direction={{ xs: "column", md: "row" }} spacing={2}>
            <FormControl fullWidth>
              <InputLabel id="snapshot-label">Snapshot</InputLabel>
              <Select label="Snapshot" labelId="snapshot-label" onChange={(event) => setSelectedSnapshot(event.target.value as SnapshotJobType)} value={selectedSnapshot}>
                {SNAPSHOT_JOB_TYPES.map((type) => (
                  <MenuItem key={type} value={type}>{type}</MenuItem>
                ))}
              </Select>
            </FormControl>
            <Button disabled={isMutating} onClick={() => executeAction(() => runSnapshotJob(selectedSnapshot), "Snapshot solicitado.")} variant="contained">
              Executar snapshot
            </Button>
          </Stack>
        </Paper>

        <Paper className="toolbar-panel" variant="outlined">
          <Typography fontWeight={800}>
            {queueLabels[selectedQueue]}: {selectedCounts?.waiting ?? 0} waiting, {selectedCounts?.active ?? 0} active, {selectedCounts?.failed ?? 0} failed
          </Typography>
        </Paper>

        <TableContainer component={Paper} variant="outlined">
          <Table>
            <TableHead>
              <TableRow>
                <TableCell>ID</TableCell>
                <TableCell>Nome</TableCell>
                <TableCell>Tentativas</TableCell>
                <TableCell>Falha</TableCell>
                <TableCell align="right">Acoes</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {jobs.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={5}>Nenhum job carregado para o filtro atual.</TableCell>
                </TableRow>
              ) : (
                jobs.map((job) => (
                  <TableRow key={String(job.id)}>
                    <TableCell>{String(job.id)}</TableCell>
                    <TableCell>{job.name ?? "-"}</TableCell>
                    <TableCell><Chip label={job.attemptsMade ?? 0} size="small" /></TableCell>
                    <TableCell>{job.failedReason ?? "-"}</TableCell>
                    <TableCell align="right">
                      <Stack direction="row" justifyContent="flex-end" spacing={1}>
                        <Button disabled={isMutating} onClick={() => executeAction(() => retryQueueJob(selectedQueue, job.id), "Retry solicitado.")} size="small" startIcon={<ReplayIcon />}>
                          Retry
                        </Button>
                        <Button color="error" disabled={isMutating} onClick={() => setRemoveTarget({ job, queue: selectedQueue })} size="small" startIcon={<DeleteOutlineIcon />}>
                          Remover
                        </Button>
                      </Stack>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </TableContainer>

        <Dialog onClose={() => setRemoveTarget(null)} open={Boolean(removeTarget)}>
          <DialogTitle>Remover job?</DialogTitle>
          <DialogContent>
            <Typography>
              Esta acao solicita a remocao do job {removeTarget ? String(removeTarget.job.id) : ""} da fila {removeTarget ? queueLabels[removeTarget.queue] : ""}.
            </Typography>
          </DialogContent>
          <DialogActions>
            <Button disabled={isMutating} onClick={() => setRemoveTarget(null)}>
              Cancelar
            </Button>
            <Button color="error" disabled={isMutating} onClick={confirmRemoveJob} variant="contained">
              Remover job
            </Button>
          </DialogActions>
        </Dialog>
      </Stack>
    </RoleGate>
  );
}
