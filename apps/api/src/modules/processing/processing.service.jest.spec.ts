import {
  status as GrpcStatus,
  handleUnaryCall,
  loadPackageDefinition,
  Server,
  ServerCredentials,
} from '@grpc/grpc-js';
import { loadSync } from '@grpc/proto-loader';
import { ServiceUnavailableException } from '@nestjs/common';
import {
  ClientGrpc,
  ClientProxyFactory,
  Transport,
} from '@nestjs/microservices';
import { readFileSync } from 'fs';
import { NEVER, of, throwError } from 'rxjs';
import { getProcessingProtoPath } from './processing.config';
import {
  PROCESSING_PROTO_PACKAGE,
  PROCESSING_PROTO_SERVICE,
} from './processing.constants';
import { ProcessingService } from './processing.service';
import {
  NormalizeTextRequest,
  NormalizeTextResponse,
  ProcessingCheckRequest,
  ProcessingCheckResponse,
  ProcessingGrpcService,
} from './processing.types';

type LoadedProcessingPackage = {
  rtsports: {
    processing: {
      v1: {
        ProcessingService: {
          service: Parameters<Server['addService']>[0];
        };
      };
    };
  };
};

describe('ProcessingService', () => {
  const originalUrl = process.env.PROCESSING_GO_GRPC_URL;
  const originalTimeout = process.env.PROCESSING_GO_GRPC_TIMEOUT_MS;

  afterEach(() => {
    restoreEnv('PROCESSING_GO_GRPC_URL', originalUrl);
    restoreEnv('PROCESSING_GO_GRPC_TIMEOUT_MS', originalTimeout);
  });

  it('uses the existing processing v1 protobuf contract', () => {
    const proto = readFileSync(getProcessingProtoPath(), 'utf8');

    expect(proto).toContain('package rtsports.processing.v1;');
    expect(proto).toContain('service ProcessingService');
    expect(proto).toContain('rpc Check(CheckRequest) returns (CheckResponse);');
    expect(proto).toContain(
      'rpc NormalizeText(NormalizeTextRequest) returns (NormalizeTextResponse);',
    );
  });

  it('calls processing-go through the protobuf gRPC contract', async () => {
    const server = new Server();
    const loadedPackage = loadProcessingPackage();

    server.addService(
      loadedPackage.rtsports.processing.v1.ProcessingService.service,
      {
        Check: ((call, callback) => {
          callback(null, {
            status: 'SERVING',
            service: 'processing-go',
            version: `test-${call.request.clientName}`,
          });
        }) satisfies handleUnaryCall<
          ProcessingCheckRequest,
          ProcessingCheckResponse
        >,
        NormalizeText: ((call, callback) => {
          const normalizedText = call.request.text.toLowerCase().trim();
          callback(null, {
            normalizedText,
            wordCount: normalizedText.split(/\s+/).filter(Boolean).length,
            runeCount: [...normalizedText].length,
          });
        }) satisfies handleUnaryCall<
          NormalizeTextRequest,
          NormalizeTextResponse
        >,
      },
    );

    const port = await bindServer(server);
    process.env.PROCESSING_GO_GRPC_URL = `127.0.0.1:${port}`;
    process.env.PROCESSING_GO_GRPC_TIMEOUT_MS = '1000';

    const client = ClientProxyFactory.create({
      transport: Transport.GRPC,
      options: {
        package: PROCESSING_PROTO_PACKAGE,
        protoPath: getProcessingProtoPath(),
        url: process.env.PROCESSING_GO_GRPC_URL,
        loader: {
          keepCase: false,
          longs: String,
          enums: String,
          defaults: true,
          oneofs: true,
        },
      },
    }) as ClientGrpc;

    const service = new ProcessingService(client);
    service.onModuleInit();

    await expect(service.check()).resolves.toEqual({
      status: 'SERVING',
      service: 'processing-go',
      version: 'test-rt-sports-api',
    });
    await expect(service.normalizeText('  RT Sports  ')).resolves.toEqual({
      normalizedText: 'rt sports',
      wordCount: 2,
      runeCount: 9,
    });

    await closeServer(server);
  });

  it('normalizes gRPC unavailability', async () => {
    const service = new ProcessingService(
      fakeClient({
        Check: () =>
          throwError(() =>
            Object.assign(new Error('transport unavailable'), {
              code: GrpcStatus.UNAVAILABLE,
            }),
          ),
        NormalizeText: () =>
          of({ normalizedText: 'unused', wordCount: 1, runeCount: 6 }),
      }),
    );
    service.onModuleInit();

    await expect(service.check()).rejects.toBeInstanceOf(
      ServiceUnavailableException,
    );
  });

  it('applies a controlled client-side timeout', async () => {
    process.env.PROCESSING_GO_GRPC_TIMEOUT_MS = '1';

    const service = new ProcessingService(
      fakeClient({
        Check: () => NEVER,
        NormalizeText: () =>
          of({ normalizedText: 'unused', wordCount: 1, runeCount: 6 }),
      }),
    );
    service.onModuleInit();

    await expect(service.check()).rejects.toMatchObject({
      message: 'Processing service timed out',
    });
  });
});

function loadProcessingPackage(): LoadedProcessingPackage {
  const packageDefinition = loadSync(getProcessingProtoPath(), {
    keepCase: false,
    longs: String,
    enums: String,
    defaults: true,
    oneofs: true,
  });

  return loadPackageDefinition(
    packageDefinition,
  ) as unknown as LoadedProcessingPackage;
}

function bindServer(server: Server): Promise<number> {
  return new Promise((resolve, reject) => {
    server.bindAsync(
      '127.0.0.1:0',
      ServerCredentials.createInsecure(),
      (error, port) => {
        if (error) {
          reject(error);
          return;
        }

        resolve(port);
      },
    );
  });
}

function closeServer(server: Server): Promise<void> {
  return new Promise((resolve) => {
    server.tryShutdown(() => resolve());
  });
}

function fakeClient(service: ProcessingGrpcService): ClientGrpc {
  return {
    getService<T extends object>(name: string): T {
      if (name !== PROCESSING_PROTO_SERVICE) {
        throw new Error(`Unexpected service: ${name}`);
      }

      return service as T;
    },
    getClientByServiceName<T = unknown>(): T {
      throw new Error('Not used by ProcessingService');
    },
  };
}

function restoreEnv(key: string, value: string | undefined) {
  if (value === undefined) {
    delete process.env[key];
    return;
  }

  process.env[key] = value;
}
