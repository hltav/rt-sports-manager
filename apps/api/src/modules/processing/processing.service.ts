import {
  Inject,
  Injectable,
  OnModuleInit,
  ServiceUnavailableException,
} from '@nestjs/common';
import { ClientGrpc } from '@nestjs/microservices';
import { Metadata, status as GrpcStatus, ServiceError } from '@grpc/grpc-js';
import { firstValueFrom, Observable, TimeoutError, timeout } from 'rxjs';
import {
  PROCESSING_GO_CLIENT_NAME_ENV,
  PROCESSING_GO_SHARED_SECRET_ENV,
  PROCESSING_GRPC_CLIENT,
  PROCESSING_PROTO_SERVICE,
} from './processing.constants';
import { getProcessingTimeoutMs } from './processing.config';
import {
  NormalizeTextResponse,
  ProcessingCheckResponse,
  ProcessingGrpcService,
} from './processing.types';

@Injectable()
export class ProcessingService implements OnModuleInit {
  private grpcService?: ProcessingGrpcService;

  constructor(
    @Inject(PROCESSING_GRPC_CLIENT)
    private readonly client: ClientGrpc,
  ) {}

  onModuleInit() {
    this.grpcService = this.client.getService<ProcessingGrpcService>(
      PROCESSING_PROTO_SERVICE,
    );
  }

  async check(): Promise<ProcessingCheckResponse> {
    return this.callProcessing((service, metadata, options) =>
      service.Check(
        {
          clientName:
            process.env[PROCESSING_GO_CLIENT_NAME_ENV] || 'rt-sports-api',
        },
        metadata,
        options,
      ),
    );
  }

  async normalizeText(text: string): Promise<NormalizeTextResponse> {
    return this.callProcessing((service, metadata, options) =>
      service.NormalizeText({ text }, metadata, options),
    );
  }

  private async callProcessing<T>(
    call: (
      service: ProcessingGrpcService,
      metadata: Metadata,
      options: { deadline: Date },
    ) => Observable<T>,
  ): Promise<T> {
    const service = this.getGrpcService();
    const timeoutMs = getProcessingTimeoutMs();
    const deadline = new Date(Date.now() + timeoutMs);

    try {
      return await firstValueFrom(
        call(service, this.buildMetadata(), { deadline }).pipe(
          timeout({ first: timeoutMs }),
        ),
      );
    } catch (error) {
      throw this.toUnavailableException(error);
    }
  }

  private getGrpcService(): ProcessingGrpcService {
    if (!this.grpcService) {
      throw new ServiceUnavailableException(
        'Processing service is unavailable',
      );
    }

    return this.grpcService;
  }

  private buildMetadata(): Metadata {
    const metadata = new Metadata();
    metadata.set(
      'x-rt-sports-client',
      process.env[PROCESSING_GO_CLIENT_NAME_ENV] || 'rt-sports-api',
    );

    const sharedSecret = process.env[PROCESSING_GO_SHARED_SECRET_ENV];
    if (sharedSecret) {
      metadata.set('authorization', `Bearer ${sharedSecret}`);
    }

    return metadata;
  }

  private toUnavailableException(error: unknown): ServiceUnavailableException {
    if (error instanceof TimeoutError) {
      return new ServiceUnavailableException('Processing service timed out');
    }

    if (isGrpcServiceError(error)) {
      if (error.code === GrpcStatus.INVALID_ARGUMENT) {
        return new ServiceUnavailableException(
          'Processing service rejected the request',
        );
      }

      return new ServiceUnavailableException(
        'Processing service is unavailable',
      );
    }

    return new ServiceUnavailableException('Processing service is unavailable');
  }
}

function isGrpcServiceError(error: unknown): error is ServiceError {
  return (
    typeof error === 'object' &&
    error !== null &&
    'code' in error &&
    typeof (error as { code: unknown }).code === 'number'
  );
}
