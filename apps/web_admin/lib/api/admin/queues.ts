import { apiRequest } from "../client";

export type AdminQueueName = "frequent" | "linking" | "heavy" | "sync";
export type AdminJobStatus = "waiting" | "active" | "failed" | "completed";
export type SnapshotJobType = "hourly" | "daily" | "weekly" | "monthly" | "yearly";

export const ADMIN_QUEUE_NAMES: AdminQueueName[] = ["frequent", "linking", "heavy", "sync"];
export const ADMIN_JOB_STATUSES: AdminJobStatus[] = ["waiting", "active", "failed", "completed"];
export const SNAPSHOT_JOB_TYPES: SnapshotJobType[] = [
  "hourly",
  "daily",
  "weekly",
  "monthly",
  "yearly",
];

export type QueueStats = {
  waiting: number;
  active: number;
  failed: number;
  completed: number;
  delayed?: number;
};

export type QueueOverview = Record<AdminQueueName, QueueStats>;

export type SerializedJob = {
  id: string | number;
  name?: string;
  data?: unknown;
  progress?: unknown;
  attemptsMade?: number;
  failedReason?: string;
  timestamp?: number;
  processedOn?: number;
  finishedOn?: number;
};

export function getQueueOverview(): Promise<QueueOverview> {
  return apiRequest<QueueOverview>("/admin/queues/overview");
}

export function getQueueJobs(params: {
  queue: AdminQueueName;
  status: AdminJobStatus;
  limit?: number;
}): Promise<SerializedJob[]> {
  const searchParams = new URLSearchParams({
    status: params.status,
    limit: String(params.limit ?? 20),
  });

  return apiRequest<SerializedJob[]>(
    `/admin/queues/${params.queue}/jobs?${searchParams.toString()}`,
  );
}

export function retryQueueJob(queue: AdminQueueName, jobId: string | number): Promise<unknown> {
  return apiRequest<unknown>(`/admin/queues/${queue}/jobs/${jobId}/retry`, {
    method: "POST",
  });
}

export function removeQueueJob(queue: AdminQueueName, jobId: string | number): Promise<unknown> {
  return apiRequest<unknown>(`/admin/queues/${queue}/jobs/${jobId}`, {
    method: "DELETE",
  });
}

export function pauseQueue(queue: AdminQueueName): Promise<unknown> {
  return apiRequest<unknown>(`/admin/queues/${queue}/pause`, {
    method: "POST",
  });
}

export function resumeQueue(queue: AdminQueueName): Promise<unknown> {
  return apiRequest<unknown>(`/admin/queues/${queue}/resume`, {
    method: "POST",
  });
}

export function runSnapshotJob(type: SnapshotJobType): Promise<unknown> {
  return apiRequest<unknown>(`/admin/jobs/snapshots/${type}`, {
    method: "POST",
  });
}
