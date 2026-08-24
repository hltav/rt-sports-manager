"use client";

import RefreshIcon from "@mui/icons-material/Refresh";
import {
  Alert,
  Box,
  Button,
  Chip,
  Paper,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Typography,
} from "@mui/material";
import { useEffect, useState } from "react";

import { RoleGate } from "../auth/RoleGate";
import {
  getCacheMetrics,
  getDatabaseMetrics,
  getErrorMetrics,
  getPerformanceReport,
  getRequestMetrics,
  type CacheMetrics,
  type DatabaseMetrics,
  type ErrorMetrics,
  type PerformanceReport,
  type RequestMetrics,
} from "../../lib/api/admin/monitoring";
import { getApiErrorMessage } from "../../lib/api/errors";
import { canAccessMonitoring } from "../../lib/auth/roles";

function formatBytes(bytes?: number): string {
  if (!bytes) return "-";
  return `${(bytes / 1024 / 1024).toFixed(2)} MB`;
}

function formatMs(value?: number): string {
  return value === undefined ? "-" : `${value} ms`;
}

export function MonitoringPage() {
  const [database, setDatabase] = useState<DatabaseMetrics | null>(null);
  const [cache, setCache] = useState<CacheMetrics | null>(null);
  const [performance, setPerformance] = useState<PerformanceReport | null>(null);
  const [requests, setRequests] = useState<RequestMetrics | null>(null);
  const [errors, setErrors] = useState<ErrorMetrics | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  async function loadMonitoring() {
    try {
      setIsLoading(true);
      setError(null);
      const [db, cacheData, performanceData, requestData, errorData] = await Promise.all([
        getDatabaseMetrics(),
        getCacheMetrics(),
        getPerformanceReport(),
        getRequestMetrics(),
        getErrorMetrics(),
      ]);

      setDatabase(db);
      setCache(cacheData);
      setPerformance(performanceData);
      setRequests(requestData);
      setErrors(errorData);
    } catch (err) {
      setError(getApiErrorMessage(err));
    } finally {
      setIsLoading(false);
    }
  }

  useEffect(() => {
    void loadMonitoring();
  }, []);

  return (
    <RoleGate allow={canAccessMonitoring} message="Monitoring exige role SUPPORT, ADMIN ou SUPER_ADMIN.">
      <Stack spacing={3}>
        <Stack direction={{ xs: "column", md: "row" }} justifyContent="space-between" spacing={2}>
          <Box>
            <Typography color="secondary" fontSize={12} fontWeight={800} textTransform="uppercase">
              Observabilidade
            </Typography>
            <Typography component="h1" variant="h4" fontWeight={900}>
              Monitoring
            </Typography>
            <Typography color="text.secondary">
              Dados reais dos endpoints administrativos de monitoramento.
            </Typography>
          </Box>
          <Button disabled={isLoading} onClick={loadMonitoring} startIcon={<RefreshIcon />} variant="contained">
            Recarregar
          </Button>
        </Stack>

        {error && <Alert severity="error">{error}</Alert>}
        {isLoading && <Alert severity="info">Carregando metricas...</Alert>}

        <Box className="metric-grid">
          <Paper className="metric-card" variant="outlined">
            <Typography color="text.secondary" fontSize={13}>Banco</Typography>
            <Typography variant="h5" fontWeight={900}>{database?.status ?? "-"}</Typography>
            <Typography color="text.secondary">Latencia: {formatMs(database?.latencyMs)}</Typography>
            <Typography color="text.secondary">Tamanho: {formatBytes(database?.sizeBytes)}</Typography>
            <Typography color="text.secondary">Conexoes: {database?.activeConnections ?? "-"}</Typography>
          </Paper>

          <Paper className="metric-card" variant="outlined">
            <Typography color="text.secondary" fontSize={13}>Cache</Typography>
            <Typography variant="h5" fontWeight={900}>{cache?.status ?? "-"}</Typography>
            <Typography color="text.secondary">Memoria: {cache?.usedMemoryHuman ?? "-"}</Typography>
            <Typography color="text.secondary">Hit rate: {cache?.hitRate ?? "-"}%</Typography>
            <Typography color="text.secondary">Clientes: {cache?.connectedClients ?? "-"}</Typography>
          </Paper>

          <Paper className="metric-card" variant="outlined">
            <Typography color="text.secondary" fontSize={13}>Performance</Typography>
            <Typography variant="h5" fontWeight={900}>{performance?.trend ?? "-"}</Typography>
            <Typography color="text.secondary">CPU media: {performance?.cpu?.avg ?? "-"}</Typography>
          </Paper>

          <Paper className="metric-card" variant="outlined">
            <Typography color="text.secondary" fontSize={13}>Erros</Typography>
            <Typography variant="h5" fontWeight={900}>{errors?.total ?? "-"}</Typography>
            <Typography color="text.secondary">Janela: ultimas 24h</Typography>
          </Paper>
        </Box>

        <TableContainer component={Paper} variant="outlined">
          <Table>
            <TableHead>
              <TableRow>
                <TableCell>Requests lentas</TableCell>
                <TableCell>Metodo</TableCell>
                <TableCell>Status</TableCell>
                <TableCell>Duração</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {(requests?.slowestRequests ?? []).length === 0 ? (
                <TableRow>
                  <TableCell colSpan={4}>Nenhuma request carregada.</TableCell>
                </TableRow>
              ) : (
                requests?.slowestRequests?.map((request, index) => (
                  <TableRow key={`${request.path}-${index}`}>
                    <TableCell>{request.path ?? "-"}</TableCell>
                    <TableCell>{request.method ?? "-"}</TableCell>
                    <TableCell>
                      <Chip label={request.statusCode ?? "-"} size="small" />
                    </TableCell>
                    <TableCell>{formatMs(request.duration)}</TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </TableContainer>

        <TableContainer component={Paper} variant="outlined">
          <Table>
            <TableHead>
              <TableRow>
                <TableCell>Erros recentes</TableCell>
                <TableCell>Metodo</TableCell>
                <TableCell>Status</TableCell>
                <TableCell>Mensagem</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {(errors?.recentErrors ?? []).length === 0 ? (
                <TableRow>
                  <TableCell colSpan={4}>Nenhum erro recente carregado.</TableCell>
                </TableRow>
              ) : (
                errors?.recentErrors?.map((item, index) => (
                  <TableRow key={`${item.path}-${index}`}>
                    <TableCell>{item.path ?? "-"}</TableCell>
                    <TableCell>{item.method ?? "-"}</TableCell>
                    <TableCell>{item.statusCode ?? "-"}</TableCell>
                    <TableCell>{item.message ?? "-"}</TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </TableContainer>
      </Stack>
    </RoleGate>
  );
}
