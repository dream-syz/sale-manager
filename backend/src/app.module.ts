import { Module } from '@nestjs/common';
import { PrismaModule } from './prisma/prisma.module';
import { ProductsModule } from './products/products.module';
import { SalesModule } from './sales/sales.module';
import { PurchasesModule } from './purchases/purchases.module';

@Module({
  imports: [
    PrismaModule,
    ProductsModule,
    SalesModule,
    PurchasesModule,
    // AuthModule would go here
  ],
  controllers: [],
  providers: [],
})
export class AppModule {}