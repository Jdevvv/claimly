import { ConfigService } from '@nestjs/config';
import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module.js';
import type { EnvironmentVariables } from './config/env.validation.js';

const app = await NestFactory.create(AppModule);

// Ferme proprement les connexions quand Docker ou Kubernetes envoie SIGTERM.
app.enableShutdownHooks();

const config = app.get<ConfigService<EnvironmentVariables, true>>(ConfigService);
await app.listen(config.get('PORT', { infer: true }));
