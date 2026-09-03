import { Module } from '@nestjs/common';
import { ClientProxyFactory, Transport } from '@nestjs/microservices';
import {
  PROCESSING_GRPC_CLIENT,
  PROCESSING_PROTO_PACKAGE,
} from './processing.constants';
import {
  getProcessingGrpcUrl,
  getProcessingProtoPath,
} from './processing.config';
import { ProcessingService } from './processing.service';

@Module({
  providers: [
    {
      provide: PROCESSING_GRPC_CLIENT,
      useFactory: () =>
        ClientProxyFactory.create({
          transport: Transport.GRPC,
          options: {
            package: PROCESSING_PROTO_PACKAGE,
            protoPath: getProcessingProtoPath(),
            url: getProcessingGrpcUrl(),
            loader: {
              keepCase: false,
              longs: String,
              enums: String,
              defaults: true,
              oneofs: true,
            },
          },
        }),
    },
    ProcessingService,
  ],
  exports: [ProcessingService],
})
export class ProcessingModule {}
