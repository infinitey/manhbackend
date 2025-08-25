import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma.service';
import { Subject, filter, Observable } from 'rxjs';

export interface CreateVitalInput {
  workerId: string;
  heartRate: number;
  temperature: number;
}

export interface VitalRow {
  id: string;
  workerId: string;
  heartRate: number;
  temperature: number;
  timestamp: Date;
}

@Injectable()
export class VitalsService {
  constructor(private readonly prisma: PrismaService) {}
  private readonly vitalSubject = new Subject<VitalRow>();

  async createVital(input: CreateVitalInput): Promise<VitalRow> {
    const created = (await this.prisma.vital.create({
      data: input,
    })) as unknown as VitalRow;
    this.vitalSubject.next(created);
    return created;
  }

  async getLatestVitals(workerId: string, limit: number): Promise<VitalRow[]> {
    const rows = await this.prisma.vital.findMany({
      where: { workerId },
      orderBy: { timestamp: 'desc' },
      take: limit,
    });
    return rows as unknown as VitalRow[];
  }

  streamForWorker(workerId: string): Observable<VitalRow> {
    return this.vitalSubject
      .asObservable()
      .pipe(filter((v) => v.workerId === workerId));
  }
}
