import { Injectable, NotFoundException, ConflictException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, In, DataSource } from 'typeorm';
import { Product } from './product.entity';
import { CreateProductDto } from './dto/create-product.dto';
import { UpdateProductDto } from './dto/update-product.dto';
import { AuditService } from 'src/audit/audit.service';
import { StockMovementsService } from '../stock-movements/stock-movements.service';
import { MovementType } from '../stock-movements/stock-movement.entity';
import { Category } from '../categories/category.entity';
import { Supplier } from '../suppliers/supplier.entity';

@Injectable()
export class ProductsService {
  constructor(
    @InjectRepository(Product)
    private productsRepository: Repository<Product>,
    @InjectRepository(Category)
    private categoryRepository: Repository<Category>,
    @InjectRepository(Supplier)
    private supplierRepository: Repository<Supplier>,
    private readonly auditService: AuditService,
    private readonly stockMovementsService: StockMovementsService,
    private dataSource: DataSource,
  ) {}

  async create(createProductDto: CreateProductDto): Promise<Product> {
    const { sku, categoryId, supplierId, quantity } = createProductDto;

    const existingProduct = await this.productsRepository.findOne({ where: { sku } });
    if (existingProduct) {
      throw new ConflictException(`Un produit avec le SKU '${sku}' existe déjà.`);
    }

    await this.validateCategoryAndSupplier(categoryId, supplierId);

    const product = this.productsRepository.create(createProductDto);
    const savedProduct = await this.productsRepository.save(product);

    if (quantity && quantity > 0) {
        await this.stockMovementsService.create({
            productId: savedProduct.id,
            quantity: quantity,
            type: MovementType.IN,
            reason: 'Stock initial',
        }, { id: 'system' } as any); // Assuming a system user for initial stock
    }

    await this.auditService.log({ eventType: 'PRODUCT_CREATE', details: `Product ${savedProduct.name} (${savedProduct.sku}) created.` });
    return savedProduct;
  }
  
  async createMultiple(createProductDtos: CreateProductDto[]): Promise<Product[]> {
    const products: Product[] = [];
    for (const dto of createProductDtos) {
      const product = await this.create(dto);
      products.push(product);
    }
    return products;
  }
  
  async updateMultiple(updateProductDtos: UpdateProductDto[]): Promise<Product[]> {
    const products: Product[] = [];
    for (const dto of updateProductDtos) {
      if (!dto.id) continue;
      // Note: This could be optimized to run in a single transaction.
      const product = await this.update(dto.id, dto);
      products.push(product);
    }
    return products;
  }


  findAll(): Promise<Product[]> {
    return this.productsRepository.find({ relations: ['category', 'supplier'] });
  }

  async findOne(id: string): Promise<Product> {
    const product = await this.productsRepository.findOne({ where: { id }, relations: ['category', 'supplier'] });
    if (!product) {
      throw new NotFoundException(`Le produit avec l'ID '${id}' n'a pas été trouvé.`);
    }
    return product;
  }

  async update(id: string, updateProductDto: UpdateProductDto): Promise<Product> {
    const { categoryId, supplierId, quantity, ...restOfDto } = updateProductDto;
    const product = await this.findOne(id);

    if (restOfDto.sku && restOfDto.sku !== product.sku) {
      const existing = await this.productsRepository.findOne({ where: { sku: restOfDto.sku } });
      if (existing) {
        throw new ConflictException(`Un produit avec le SKU '${restOfDto.sku}' existe déjà.`);
      }
    }
    
    await this.validateCategoryAndSupplier(categoryId, supplierId);
    
    // Handle quantity changes through stock movements
    if (quantity !== undefined && quantity !== product.quantity) {
        const diff = quantity - product.quantity;
        if (diff > 0) {
            await this.stockMovementsService.create({ productId: id, quantity: diff, type: MovementType.IN, reason: 'Ajustement manuel' }, {id: 'system'} as any);
        } else if (diff < 0) {
            await this.stockMovementsService.create({ productId: id, quantity: Math.abs(diff), type: MovementType.OUT, reason: 'Ajustement manuel' }, {id: 'system'} as any);
        }
    }

    Object.assign(product, restOfDto);
    
    // Explicitly assign IDs to avoid issues with saving relations
    if (categoryId) product.categoryId = categoryId;
    if (supplierId) product.supplierId = supplierId;

    const updatedProduct = await this.productsRepository.save(product);
    await this.auditService.log({ eventType: 'PRODUCT_UPDATE', details: `Product ${updatedProduct.name} (${updatedProduct.sku}) updated.` });
    return this.findOne(id); // refetch to get relations
  }

  async remove(id: string): Promise<void> {
    const result = await this.productsRepository.delete(id);
    if (result.affected === 0) {
      throw new NotFoundException(`Le produit avec l'ID '${id}' n'a pas été trouvé.`);
    }
    await this.auditService.log({ eventType: 'PRODUCT_DELETE', details: `Product with ID ${id} deleted.` });
  }

  async removeMultiple(ids: string[]): Promise<void> {
    const result = await this.productsRepository.delete(ids);
    if (result.affected === 0) {
      throw new NotFoundException('Aucun des produits spécifiés n\'a été trouvé.');
    }
    await this.auditService.log({ eventType: 'PRODUCT_BULK_DELETE', details: `${result.affected} products deleted.` });
  }

  private async validateCategoryAndSupplier(categoryId?: string, supplierId?: string) {
    if (categoryId) {
        const categoryExists = await this.categoryRepository.findOneBy({ id: categoryId });
        if (!categoryExists) throw new NotFoundException(`La catégorie avec l'ID '${categoryId}' n'existe pas.`);
    }
    if (supplierId) {
        const supplierExists = await this.supplierRepository.findOneBy({ id: supplierId });
        if (!supplierExists) throw new NotFoundException(`Le fournisseur avec l'ID '${supplierId}' n'existe pas.`);
    }
  }
}
