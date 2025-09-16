import { Controller, Get, Post, Body, Patch, Param, Delete, UseGuards, ParseUUIDPipe, HttpCode, HttpStatus, Query } from '@nestjs/common';
import { ProductsService } from './products.service';
import { CreateProductDto } from './dto/create-product.dto';
import { UpdateProductDto } from './dto/update-product.dto';
import { ApiTags, ApiBearerAuth, ApiOperation, ApiResponse } from '@nestjs/swagger';
import { JwtAuthGuard } from '../../auth/guards/jwt-auth.guard';
import { PermissionsGuard } from '../../auth/guards/permissions.guard';
import { Permissions } from '../../auth/decorators/permissions.decorator';
import { Product } from './product.entity';

@ApiTags('Inventory - Products')
@ApiBearerAuth()
@Controller('inventory/products')
@UseGuards(JwtAuthGuard, PermissionsGuard)
export class ProductsController {
  constructor(private readonly productsService: ProductsService) {}

  @Post()
  @Permissions('MANAGE_INVENTORY')
  @ApiOperation({ summary: 'Create a new product' })
  create(@Body() createProductDto: CreateProductDto): Promise<Product> {
    return this.productsService.create(createProductDto);
  }

  @Post('batch/add')
  @Permissions('MANAGE_INVENTORY')
  @ApiOperation({ summary: 'Add multiple products in a batch' })
  addMultiple(@Body() body: { products: CreateProductDto[] }): Promise<Product[]> {
    return this.productsService.createMultiple(body.products);
  }

  @Post('batch/update')
  @Permissions('MANAGE_INVENTORY')
  @ApiOperation({ summary: 'Update multiple products in a batch' })
  updateMultiple(@Body() body: { products: UpdateProductDto[] }): Promise<Product[]> {
    return this.productsService.updateMultiple(body.products);
  }

  @Post('batch/delete')
  @Permissions('MANAGE_INVENTORY')
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({ summary: 'Delete multiple products by their IDs' })
  deleteMultiple(@Body() body: { ids: string[] }): Promise<void> {
    return this.productsService.removeMultiple(body.ids);
  }

  @Get()
  @Permissions('VIEW_INVENTORY')
  @ApiOperation({ summary: 'Get all products' })
  findAll(): Promise<Product[]> {
    return this.productsService.findAll();
  }

  @Get(':id')
  @Permissions('VIEW_INVENTORY')
  @ApiOperation({ summary: 'Get a single product by ID' })
  findOne(@Param('id', ParseUUIDPipe) id: string): Promise<Product> {
    return this.productsService.findOne(id);
  }

  @Patch(':id')
  @Permissions('MANAGE_INVENTORY')
  @ApiOperation({ summary: 'Update a product' })
  update(@Param('id', ParseUUIDPipe) id: string, @Body() updateProductDto: UpdateProductDto): Promise<Product> {
    return this.productsService.update(id, updateProductDto);
  }

  @Delete(':id')
  @Permissions('MANAGE_INVENTORY')
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({ summary: 'Delete a product' })
  remove(@Param('id', ParseUUIDPipe) id: string): Promise<void> {
    return this.productsService.remove(id);
  }
}
