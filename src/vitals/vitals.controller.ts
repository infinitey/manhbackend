import { Body, Controller, Get, Post, Query, Sse } from '@nestjs/common';
import { Observable, map } from 'rxjs';
import { VitalsService } from './vitals.service';
import { CreateVitalDto } from './dto/create-vital.dto';

@Controller('vitals')
export class VitalsController {
  constructor(private readonly vitalsService: VitalsService) {}

  @Post()
  async create(@Body() dto: CreateVitalDto) {
    const { workerId, heartRate, temperature } = dto;
    return this.vitalsService.createVital({ workerId, heartRate, temperature });
  }

  @Get()
  async latest(
    @Query('workerId') workerId = 'worker-1',
    @Query('limit') limitParam?: string,
  ) {
    const limit = Math.min(100, Math.max(1, Number(limitParam ?? 10)));
    return this.vitalsService.getLatestVitals(workerId, limit);
  }

  @Sse('stream')
  stream(
    @Query('workerId') workerId = 'worker-1',
  ): Observable<{ data: unknown }> {
    return this.vitalsService
      .streamForWorker(workerId)
      .pipe(map((v) => ({ data: v })));
  }
}
