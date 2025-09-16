import { Controller, Get, Post, Body, Param, ParseUUIDPipe, UseGuards, Request } from '@nestjs/common';
import { ServiceStocksService } from './service-stocks.service';
import { ApiTags, ApiBearerAuth, ApiOperation } from '@nestjs/swagger';
import { JwtAuthGuard } from 'src/auth/guards/jwt-auth.guard';
import { PermissionsGuard } from 'src/auth/guards/permissions.guard';
import { Permissions } from 'src/auth/decorators/permissions.decorator';
import { ServiceStock } from './service-stock.entity';
import { AssignStockDto } from './dto/assign-stock.dto';

@ApiTags('Services Management - Service Stocks')
@ApiBearerAuth()
@Controller('services-management/service-stocks')
@UseGuards(JwtAuthGuard, PermissionsGuard)
export class ServiceStocksController {
  constructor(private readonly serviceStocksService: ServiceStocksService) {}

  @Get()
  @Permissions('VIEW_INVENTORY')
  @ApiOperation({ summary: 'Get all service stock assignments' })
  findAll(): Promise<ServiceStock[]> {
    return this.serviceStocksService.findAll();
  }

  @Post('assign/:serviceId')
  @Permissions('MANAGE_INVENTORY')
  @ApiOperation({ summary: 'Assign stock to a service' })
  assignStock(
    @Request() req,
    @Param('serviceId', ParseUUIDPipe) serviceId: string,
    @Body() assignStockDto: AssignStockDto,
  ): Promise<ServiceStock[]> {
    return this.serviceStocksService.assignStockToService(serviceId, assignStockDto.assignments, req.user);
  }
}
