import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ServiceStocksService } from './service-stocks.service';
import { ServiceStocksController } from './service-stocks.controller';
import { ServiceStock } from './service-stock.entity';
import { Product } from 'src/inventory/products/product.entity';
import { Service } from '../services/service.entity';
import { InventoryModule } from 'src/inventory/inventory.module';

@Module({
  imports: [
    TypeOrmModule.forFeature([ServiceStock, Product, Service]),
    InventoryModule,
  ],
  controllers: [ServiceStocksController],
  providers: [ServiceStocksService],
})
export class ServiceStocksModule {}
