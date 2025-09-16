import { Injectable, NotFoundException, ConflictException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Service } from './service.entity';
import { CreateServiceDto } from './dto/create-service.dto';
import { AuditService } from 'src/audit/audit.service';

@Injectable()
export class ServicesService {
  constructor(
    @InjectRepository(Service)
    private servicesRepository: Repository<Service>,
    private readonly auditService: AuditService,
  ) {}

  async create(createServiceDto: CreateServiceDto): Promise<Service> {
    const { name } = createServiceDto;
    const existing = await this.servicesRepository.findOne({ where: { name } });
    if (existing) {
      throw new ConflictException(`Le service '${name}' existe déjà.`);
    }
    const service = this.servicesRepository.create(createServiceDto);
    const savedService = await this.servicesRepository.save(service);
    await this.auditService.log({ eventType: 'SERVICE_CREATE', details: `Service ${savedService.name} created.` });
    return savedService;
  }

  findAll(): Promise<Service[]> {
    return this.servicesRepository.find();
  }

  async findOne(id: string): Promise<Service> {
    const service = await this.servicesRepository.findOneBy({ id });
    if (!service) {
      throw new NotFoundException(`Le service avec l'ID '${id}' n'a pas été trouvé.`);
    }
    return service;
  }

  async update(id: string, updateServiceDto: CreateServiceDto): Promise<Service> {
    const service = await this.findOne(id);
    Object.assign(service, updateServiceDto);
    const updatedService = await this.servicesRepository.save(service);
    await this.auditService.log({ eventType: 'SERVICE_UPDATE', details: `Service ${updatedService.name} updated.` });
    return updatedService;
  }

  async remove(id: string): Promise<void> {
    const result = await this.servicesRepository.delete(id);
    if (result.affected === 0) {
      throw new NotFoundException(`Le service avec l'ID '${id}' n'a pas été trouvé.`);
    }
    await this.auditService.log({ eventType: 'SERVICE_DELETE', details: `Service with ID ${id} deleted.` });
  }
}
