import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, DataSource } from 'typeorm';
import { ServiceStock } from './service-stock.entity';
import { Product } from 'src/inventory/products/product.entity';
import { Service } from '../services/service.entity';
import { User } from 'src/users/entities/user.entity';
import { StockMovementsService } from 'src/inventory/stock-movements/stock-movements.service';
import { MovementType } from 'src/inventory/stock-movements/stock-movement.entity';

interface Assignment {
    productId: string;
    quantity: number;
    reason: string;
}

@Injectable()
export class ServiceStocksService {
  constructor(
    @InjectRepository(ServiceStock)
    private serviceStocksRepository: Repository<ServiceStock>,
    private readonly stockMovementsService: StockMovementsService,
    private dataSource: DataSource,
  ) {}

  findAll(): Promise<ServiceStock[]> {
    return this.serviceStocksRepository.find({ relations: ['product', 'service'] });
  }

  async assignStockToService(serviceId: string, assignments: Assignment[], user: User): Promise<ServiceStock[]> {
    return this.dataSource.transaction(async (transactionalEntityManager) => {
      const serviceRepository = transactionalEntityManager.getRepository(Service);
      const service = await serviceRepository.findOneBy({ id: serviceId });
      if (!service) {
        throw new NotFoundException(`Le service avec l'ID '${serviceId}' n'a pas été trouvé.`);
      }

      const productRepository = transactionalEntityManager.getRepository(Product);
      const serviceStockRepository = transactionalEntityManager.getRepository(ServiceStock);
      const savedAssignments: ServiceStock[] = [];

      for (const assignment of assignments) {
        const product = await productRepository.findOneBy({ id: assignment.productId });
        if (!product) {
          throw new NotFoundException(`Le produit avec l'ID '${assignment.productId}' n'a pas été trouvé.`);
        }
        
        // This is a stock entry *into* a service, so it's an OUT movement from general inventory
        // and an IN movement for the service's log.
        // The frontend model seems to conflate this. Let's align with the frontend:
        // Assigning stock is an 'in' movement for the service. The total product quantity doesn't change,
        // just its allocation.
        
        // First check if enough unassigned stock exists
        const assignedStocks = await serviceStockRepository.find({ where: { productId: product.id } });
        const totalAssigned = assignedStocks.reduce((sum, current) => sum + current.quantity, 0);
        const unassignedQuantity = product.quantity - totalAssigned;
        
        if (assignment.quantity > unassignedQuantity) {
            throw new BadRequestException(`Stock non affecté insuffisant pour le produit ${product.name}. Demandé: ${assignment.quantity}, Disponible: ${unassignedQuantity}`);
        }
        
        // Log an IN movement for the service
        await this.stockMovementsService.create({
            productId: assignment.productId,
            quantity: assignment.quantity,
            type: MovementType.IN,
            reason: assignment.reason || `Affectation à ${service.name}`,
            serviceId: serviceId,
        }, user);

        let serviceStock = await serviceStockRepository.findOne({ where: { serviceId, productId: assignment.productId } });
        if (serviceStock) {
          serviceStock.quantity += assignment.quantity;
        } else {
          serviceStock = serviceStockRepository.create({
            serviceId,
            productId: assignment.productId,
            quantity: assignment.quantity,
          });
        }
        savedAssignments.push(await serviceStockRepository.save(serviceStock));
      }

      return savedAssignments;
    });
  }
}
