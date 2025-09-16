import { Module } from '@nestjs/common';
import { ServicesModule } from './services/services.module';
import { ServiceStocksModule } from './service-stocks/service-stocks.module';

@Module({
  imports: [ServicesModule, ServiceStocksModule],
  exports: [ServicesModule, ServiceStocksModule],
})
export class ServicesManagementModule {}
