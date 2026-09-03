import { existsSync } from 'fs';
import { resolve } from 'path';
import {
  PROCESSING_DEFAULT_GRPC_URL,
  PROCESSING_DEFAULT_TIMEOUT_MS,
  PROCESSING_GO_GRPC_TIMEOUT_MS_ENV,
  PROCESSING_GO_GRPC_URL_ENV,
} from './processing.constants';

export function getProcessingProtoPath(baseDir = process.cwd()): string {
  const candidates = [
    resolve(
      baseDir,
      'packages/contracts/protobuf/processing/v1/processing.proto',
    ),
    resolve(
      baseDir,
      '../../packages/contracts/protobuf/processing/v1/processing.proto',
    ),
    resolve(
      __dirname,
      '../../../../../packages/contracts/protobuf/processing/v1/processing.proto',
    ),
  ];

  const protoPath = candidates.find((candidate) => existsSync(candidate));
  if (!protoPath) {
    throw new Error('processing.proto contract was not found');
  }

  return protoPath;
}

export function getProcessingGrpcUrl(): string {
  return process.env[PROCESSING_GO_GRPC_URL_ENV] || PROCESSING_DEFAULT_GRPC_URL;
}

export function getProcessingTimeoutMs(): number {
  const configured = process.env[PROCESSING_GO_GRPC_TIMEOUT_MS_ENV];
  if (!configured) {
    return PROCESSING_DEFAULT_TIMEOUT_MS;
  }

  const timeoutMs = Number(configured);
  if (!Number.isInteger(timeoutMs) || timeoutMs <= 0) {
    throw new Error(
      `${PROCESSING_GO_GRPC_TIMEOUT_MS_ENV} must be a positive integer`,
    );
  }

  return timeoutMs;
}
