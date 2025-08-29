/**
 * This is not a production server yet!
 * This is only a minimal backend to get started.
 */

import { Logger } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import { AppModule } from './app/app.module';
import { MicroserviceOptions, Transport } from '@nestjs/microservices';
// eslint-disable-next-line @nx/enforce-module-boundaries
import { TX_AUTH_ENGINE_PACKAGE_NAME } from '../../../types/proto/authengine';
import { join } from 'path';
import { GrpcLoggingInterceptor } from './app/log.interceptor';
import * as fs from 'fs';
import { ServerCredentials } from '@grpc/grpc-js';

const certsPath = join(process.cwd(), 'apps/authengine-processor/certs');

async function bootstrap() {
  console.log(process.env.NODE_ENV);
  const serverCredentials = process.env.NODE_ENV !== 'production' ? null : ServerCredentials.createSsl(
    fs.readFileSync(join(certsPath, 'ca.crt')),
    [
      {
        cert_chain: fs.readFileSync(join(certsPath, 'server.crt')),
        private_key: fs.readFileSync(join(certsPath, 'server.key')),
      },
    ],
    true,
  );

  const app = await NestFactory.createMicroservice<MicroserviceOptions>(AppModule, {
    transport: Transport.GRPC,
    options: {
      package: TX_AUTH_ENGINE_PACKAGE_NAME,
      protoPath: join(__dirname, 'proto/authengine.proto'),
      url: '0.0.0.0:50051', 
      credentials : serverCredentials
    }
  });
  app.useGlobalInterceptors(new GrpcLoggingInterceptor())
  await app.listen();

  Logger.log(
    `Application is running on gRPC Channel at 0.0.0.0:50051`
  );
}

bootstrap();
