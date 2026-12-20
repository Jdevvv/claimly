import { Controller, Get } from '@nestjs/common';

@Controller('health')
export class HealthController {
  // Ne teste aucune dépendance : redémarrer l'API ne réparerait pas une base en panne.
  @Get('live')
  live() {
    return { status: 'ok' };
  }
}
