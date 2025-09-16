import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ProductsService } from './products.service';
import { ProductsController } from './products.controller';
import { Product } from './product.entity';
import { AuditModule } from 'src/audit/audit.module';
import { StockMovementsModule } from '../stock-movements/stock-movements.module';
import { GeminiModule } from 'src/shared/gemini/gemini.module';
import { Category } from '../categories/category.entity';
import { Supplier } from '../suppliers/supplier.entity';

@Module({
  imports: [
    TypeOrmModule.forFeature([Product, Category, Supplier]),
    AuditModule,
    StockMovementsModule,
    GeminiModule,
  ],
  controllers: [ProductsController],
  providers: [ProductsService],
  exports: [ProductsService],
})
export class ProductsModule {}
