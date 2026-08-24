import { apiRequest } from "../client";

export type DatabaseMetrics = {
  status: "connected" | "error";
  latencyMs?: number;
  sizeBytes?: number;
  activeConnections?: number;
  timestamp?: string;
};

export type CacheMetrics = {
  status: string;
  usedMemoryHuman?: string;
  connectedClients?: number;
  hitRate?: number;
  timestamp?: string;
};

export type PerformanceReport = {
  cpu?: {
    avg?: string;
  };
  memory?: unknown;
  trend?: string;
  [key: string]: unknown;
};

export type RequestMetrics = {
  total?: number;
  avgDuration?: number;
  slowestRequests?: Array<{
    method?: string;
    path?: string;
    duration?: number;
    statusCode?: number;
    timestamp?: string;
  }>;
};

export type ErrorMetrics = {
  total?: number;
  recentErrors?: Array<{
    method?: string;
    path?: string;
    statusCode?: number;
    message?: string;
    timestamp?: string;
  }>;
};

export function getDatabaseMetrics(): Promise<DatabaseMetrics> {
  return apiRequest<DatabaseMetrics>("/admin/monitoring/database");
}

export function getCacheMetrics(): Promise<CacheMetrics> {
  return apiRequest<CacheMetrics>("/admin/monitoring/cache");
}

export function getPerformanceReport(period = "24h"): Promise<PerformanceReport> {
  const params = new URLSearchParams({ period });
  return apiRequest<PerformanceReport>(`/admin/monitoring/performance?${params.toString()}`);
}

export function getRequestMetrics(limit = 20): Promise<RequestMetrics> {
  const params = new URLSearchParams({ limit: String(limit) });
  return apiRequest<RequestMetrics>(`/admin/monitoring/requests?${params.toString()}`);
}

export function getErrorMetrics(hours = 24): Promise<ErrorMetrics> {
  const params = new URLSearchParams({ hours: String(hours) });
  return apiRequest<ErrorMetrics>(`/admin/monitoring/errors?${params.toString()}`);
}
