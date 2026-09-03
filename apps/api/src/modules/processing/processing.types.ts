import { Metadata, CallOptions } from '@grpc/grpc-js';
import { Observable } from 'rxjs';

export type ProcessingCheckRequest = {
  clientName: string;
};

export type ProcessingCheckResponse = {
  status: string;
  service: string;
  version: string;
};

export type NormalizeTextRequest = {
  text: string;
};

export type NormalizeTextResponse = {
  normalizedText: string;
  wordCount: number;
  runeCount: number;
};

export type ProcessingGrpcService = {
  Check(
    request: ProcessingCheckRequest,
    metadata: Metadata,
    options: CallOptions,
  ): Observable<ProcessingCheckResponse>;
  NormalizeText(
    request: NormalizeTextRequest,
    metadata: Metadata,
    options: CallOptions,
  ): Observable<NormalizeTextResponse>;
};
