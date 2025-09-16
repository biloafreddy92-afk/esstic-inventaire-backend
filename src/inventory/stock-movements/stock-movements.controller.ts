import { Controller, Get, Post, Body, UseGuards, Request } from '@nestjs/common';
import { StockMovementsService } from './stock-movements.service';
import { CreateStockMovementDto } from './dto/create-stock-movement.dto';
import { ApiTags, ApiBearerAuth, ApiOperation } from '@nestjs/swagger';
import { JwtAuthGuard } from '../../auth/guards/jwt-auth.guard';
import { PermissionsGuard } from '../../auth/guards/permissions.guard';
import { Permissions } from '../../auth/decorators/permissions.decorator';
import { StockMovement } from './stock-movement.entity';

@ApiTags('Inventory - Stock Movements')
@ApiBearerAuth()
@Controller('inventory/stock-movements')
@UseGuards(JwtAuthGuard, PermissionsGuard)
export class StockMovementsController {
  constructor(private readonly stockMovementsService: StockMovementsService) {}

  @Post()
  @Permissions('MANAGE_INVENTORY')
  @ApiOperation({ summary: 'Create a new stock movement' })
  create(@Request() req, @Body() createStockMovementDto: CreateStockMovementDto): Promise<StockMovement> {
    return this.stockMovementsService.create(createStockMovementDto, req.user);
  }

  @Post('batch')
  @Permissions('MANAGE_INVENTORY')
  @ApiOperation({ summary: 'Create multiple stock movements' })
  createMultiple(@Request() req, @Body() body: { movements: CreateStockMovementDto[] }): Promise<StockMovement[]> {
    return this.stockMovementsService.createMultiple(body.movements, req.user);
  }

  @Get()
  @Permissions('VIEW_INVENTORY')
  @ApiOperation({ summary: 'Get all stock movements' })
  findAll(): Promise<StockMovement[]> {
    return this.stockMovementsService.findAll();
  }
}
