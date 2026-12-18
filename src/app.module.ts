import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { MongoModule } from './shared/infrastructure/database/mongodb/mongo.module.js';
import { DrizzleModule } from './shared/infrastructure/database/postgres/drizzle.module.js';
import { CqrsModule } from '@nestjs/cqrs';
import { ProductModule } from './product/product.module.js';
import { CustomersModule } from './customers/customers.module.js';
import { OrderModule } from './order/order.module.js';
import { PaymentModule } from './payment/payment.module.js';
import { LoggingModule } from './shared/infrastructure/logging/ogging.module.js';
import { HealthModule } from './shared/infrastructure/health/ health.module.js';

@Module({
  imports: [
    CqrsModule.forRoot(),
    ConfigModule.forRoot({ isGlobal: true }),
    ProductModule,
    CustomersModule,
    OrderModule,
    PaymentModule,
    MongoModule,
    DrizzleModule,
    LoggingModule,
    HealthModule,
  ],
  controllers: [],
  providers: [],
})
export class AppModule {}
