import { Module } from '@nestjs/common';
import { ProductsModule } from './products/products.module';
import { CategoriesModule } from './categories/categories.module';
import { SuppliersModule } from './suppliers/suppliers.module';
import { StockMovementsModule } from './stock-movements/stock-movements.module';

@Module({
  imports: [
    ProductsModule,
    CategoriesModule,
    SuppliersModule,
    StockMovementsModule,
  ],
  exports: [
    ProductsModule,
    CategoriesModule,
    SuppliersModule,
    StockMovementsModule,
  ],
})
export class InventoryModule {}
