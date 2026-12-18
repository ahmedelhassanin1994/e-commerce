import { Controller, Get, Inject } from '@nestjs/common';
import {
  HealthCheck,
  HealthCheckService,
  HealthIndicatorService,
} from '@nestjs/terminus';
import type { Db } from 'mongodb';
import type { DrizzleDb } from '../database/postgres/drizzle.providor.js';
import { DRIZZLE } from '../database/postgres/drizzle.providor.js';
import { MONGO_DB } from '../database/mongodb/mongo.provider.js';
import { sql } from 'drizzle-orm';

@Controller('health')
export class HealthController {
  constructor(
    private readonly health: HealthCheckService,
    private readonly healthIndicator: HealthIndicatorService,
    @Inject(DRIZZLE) private readonly postgres: DrizzleDb,
    @Inject(MONGO_DB) private readonly mongo: Db,
  ) {}

  // Checks whether the application process is alive.
  @Get('live')
  @HealthCheck()
  live() {
    return this.health.check([]);
  }

  // Checks whether the application can accept traffic.
  @Get('ready')
  @HealthCheck()
  ready() {
    return this.health.check([
      () =>
        this.checkDatabase('postgres', () =>
          this.postgres.execute(sql`select 1`),
        ),
      () =>
        this.checkDatabase('mongodb', () => this.mongo.command({ ping: 1 })),
    ]);
  }

  private async checkDatabase(key: string, probe: () => Promise<unknown>) {
    const indicator = this.healthIndicator.check(key);
    let timeout: NodeJS.Timeout | undefined;

    try {
      await Promise.race([
        probe(),
        new Promise<never>((_, reject) => {
          timeout = setTimeout(
            () => reject(new Error('Health check timed out')),
            1000,
          );
        }),
      ]);
      if (timeout) clearTimeout(timeout);
      return indicator.up();
    } catch (error) {
      if (timeout) clearTimeout(timeout);
      return indicator.down({
        message:
          error instanceof Error ? error.message : 'Database unavailable',
      });
    }
  }
}
