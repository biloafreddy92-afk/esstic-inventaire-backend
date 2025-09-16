import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, DataSource } from 'typeorm';
import { StockMovement, MovementType } from './stock-movement.entity';
import { CreateStockMovementDto } from './dto/create-stock-movement.dto';
import { Product } from '../products/product.entity';
import { User } from 'src/users/entities/user.entity';
import { AuditService } from 'src/audit/audit.service';

@Injectable()
export class StockMovementsService {
  constructor(
    @InjectRepository(StockMovement)
    private stockMovementsRepository: Repository<StockMovement>,
    private dataSource: DataSource,
    private readonly auditService: AuditService,
  ) {}

  async create(createStockMovementDto: CreateStockMovementDto, user: User): Promise<StockMovement> {
    const { productId, quantity, type } = createStockMovementDto;
    
    if (quantity <= 0) {
      throw new BadRequestException('La quantité doit être positive.');
    }

    return this.dataSource.transaction(async (transactionalEntityManager) => {
      const productRepository = transactionalEntityManager.getRepository(Product);
      const product = await productRepository.findOneBy({ id: productId });
      if (!product) {
        throw new NotFoundException(`Le produit avec l'ID '${productId}' n'a pas été trouvé.`);
      }

      if (type === MovementType.OUT && product.quantity < quantity) {
        throw new BadRequestException(`Stock insuffisant pour le produit '${product.name}'.`);
      }

      product.quantity += (type === MovementType.IN ? quantity : -quantity);
      await productRepository.save(product);

      const movement = transactionalEntityManager.create(StockMovement, {
        ...createStockMovementDto,
        user,
      });
      const savedMovement = await transactionalEntityManager.save(movement);

      await this.auditService.log({
        userId: user.id,
        eventType: 'STOCK_MOVEMENT',
        details: `Stock movement for ${product.name}: ${type} ${quantity}. Reason: ${movement.reason}`,
      });

      return savedMovement;
    });
  }
  
  async createMultiple(movements: CreateStockMovementDto[], user: User): Promise<StockMovement[]> {
    const savedMovements: StockMovement[] = [];
    // Could be wrapped in a transaction for all-or-nothing, but for now, process individually
    for (const movementDto of movements) {
        const savedMovement = await this.create(movementDto, user);
        savedMovements.push(savedMovement);
    }
    return savedMovements;
  }

  findAll(): Promise<StockMovement[]> {
    return this.stockMovementsRepository.find({ relations: ['product', 'user', 'service'], order: { createdAt: 'DESC' } });
  }
}
