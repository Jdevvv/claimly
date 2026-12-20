import { Controller, Get } from '@nestjs/common';
import { HealthCheck, HealthCheckService, MongooseHealthIndicator } from '@nestjs/terminus';
import { Public } from '../auth/auth.decorators.js';

// probes don't send a user id
@Public()
@Controller('health')
export class HealthController {
  constructor(
    private readonly health: HealthCheckService,
    private readonly mongoose: MongooseHealthIndicator,
  ) {}

  // no db check here, restarting the API won't fix a broken database
  @Get('live')
  live() {
    return { status: 'ok' };
  }

  // returns 503 when MongoDB is down so we stop getting traffic
  @Get('ready')
  @HealthCheck()
  ready() {
    return this.health.check([() => this.mongoose.pingCheck('mongodb', { timeout: 1000 })]);
  }
}
