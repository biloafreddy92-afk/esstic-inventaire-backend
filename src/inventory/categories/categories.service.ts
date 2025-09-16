import { Injectable, NotFoundException, ConflictException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Category } from './category.entity';
import { CreateCategoryDto } from './dto/create-category.dto';
import { AuditService } from 'src/audit/audit.service';

@Injectable()
export class CategoriesService {
  constructor(
    @InjectRepository(Category)
    private categoriesRepository: Repository<Category>,
    private readonly auditService: AuditService,
  ) {}

  async create(createCategoryDto: CreateCategoryDto): Promise<Category> {
    const { name } = createCategoryDto;
    const existing = await this.categoriesRepository.findOne({ where: { name } });
    if (existing) {
      throw new ConflictException(`La catégorie '${name}' existe déjà.`);
    }
    const category = this.categoriesRepository.create(createCategoryDto);
    const savedCategory = await this.categoriesRepository.save(category);
    await this.auditService.log({ eventType: 'CATEGORY_CREATE', details: `Category ${savedCategory.name} created.` });
    return savedCategory;
  }

  findAll(): Promise<Category[]> {
    return this.categoriesRepository.find();
  }

  async findOne(id: string): Promise<Category> {
    const category = await this.categoriesRepository.findOneBy({ id });
    if (!category) {
      throw new NotFoundException(`La catégorie avec l'ID '${id}' n'a pas été trouvée.`);
    }
    return category;
  }

  async update(id: string, updateCategoryDto: CreateCategoryDto): Promise<Category> {
    const category = await this.findOne(id);
    Object.assign(category, updateCategoryDto);
    const updatedCategory = await this.categoriesRepository.save(category);
    await this.auditService.log({ eventType: 'CATEGORY_UPDATE', details: `Category ${updatedCategory.name} updated.` });
    return updatedCategory;
  }

  async remove(id: string): Promise<void> {
    const result = await this.categoriesRepository.delete(id);
    if (result.affected === 0) {
      throw new NotFoundException(`La catégorie avec l'ID '${id}' n'a pas été trouvée.`);
    }
    await this.auditService.log({ eventType: 'CATEGORY_DELETE', details: `Category with ID ${id} deleted.` });
  }
}
