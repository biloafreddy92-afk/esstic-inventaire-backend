import { Controller, Get, UseGuards } from '@nestjs/common';
import { SuppliersService } from './suppliers.service';
import { ApiTags, ApiBearerAuth, ApiOperation } from '@nestjs/swagger';
import { JwtAuthGuard } from '../../auth/guards/jwt-auth.guard';
import { PermissionsGuard } from '../../auth/guards/permissions.guard';
import { Permissions } from '../../auth/decorators/permissions.decorator';
import { Supplier } from './supplier.entity';

@ApiTags('Inventory - Suppliers')
@ApiBearerAuth()
@Controller('inventory/suppliers')
@UseGuards(JwtAuthGuard, PermissionsGuard)
export class SuppliersController {
  constructor(private readonly suppliersService: SuppliersService) {}

  @Get()
  @Permissions('VIEW_INVENTORY')
  @ApiOperation({ summary: 'Get all suppliers' })
  findAll(): Promise<Supplier[]> {
    return this.suppliersService.findAll();
  }
}
