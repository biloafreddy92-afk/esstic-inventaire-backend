import { Injectable, NotFoundException, ConflictException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { In, Repository } from 'typeorm';
import { CreateRoleDto } from './dto/create-role.dto';
import { UpdateRoleDto } from './dto/update-role.dto';
import { Role } from '../../users/entities/role.entity';
import { Permission } from '../../users/entities/permission.entity';
import { AuditService } from 'src/audit/audit.service';

@Injectable()
export class RolesService {
  constructor(
    @InjectRepository(Role)
    private rolesRepository: Repository<Role>,
    @InjectRepository(Permission)
    private permissionsRepository: Repository<Permission>,
    private readonly auditService: AuditService,
  ) {}

  async create(createRoleDto: CreateRoleDto): Promise<Role> {
    const { name, permissions: permissionNames } = createRoleDto;

    const existingRole = await this.rolesRepository.findOne({ where: { name } });
    if (existingRole) {
      throw new ConflictException(`Le rôle '${name}' existe déjà.`);
    }

    const permissions = await this.permissionsRepository.findBy({ name: In(permissionNames) });
    if (permissions.length !== permissionNames.length) {
      throw new NotFoundException('Une ou plusieurs permissions n\'ont pas été trouvées.');
    }

    const newRole = this.rolesRepository.create({
      name,
      description: createRoleDto.description,
      permissions,
    });
    
    const savedRole = await this.rolesRepository.save(newRole);
    await this.auditService.log({ eventType: 'ROLE_CREATE', details: `Role ${savedRole.name} created.` });
    return savedRole;
  }

  findAll(): Promise<Role[]> {
    return this.rolesRepository.find();
  }

  async findOne(id: string): Promise<Role> {
    const role = await this.rolesRepository.findOne({ where: { id } });
    if (!role) {
      throw new NotFoundException(`Le rôle avec l'ID '${id}' n'a pas été trouvé.`);
    }
    return role;
  }

  async update(id: string, updateRoleDto: UpdateRoleDto): Promise<Role> {
    const role = await this.findOne(id);

    if (updateRoleDto.name && updateRoleDto.name !== role.name) {
      const existingRole = await this.rolesRepository.findOne({ where: { name: updateRoleDto.name } });
      if (existingRole) {
        throw new ConflictException(`Le rôle '${updateRoleDto.name}' existe déjà.`);
      }
    }

    if (updateRoleDto.permissions) {
      const permissions = await this.permissionsRepository.findBy({ name: In(updateRoleDto.permissions) });
      if (permissions.length !== updateRoleDto.permissions.length) {
        throw new NotFoundException('Une ou plusieurs permissions n\'ont pas été trouvées.');
      }
      role.permissions = permissions;
    }
    
    Object.assign(role, { name: updateRoleDto.name, description: updateRoleDto.description });

    const updatedRole = await this.rolesRepository.save(role);
    await this.auditService.log({ eventType: 'ROLE_UPDATE', details: `Role ${updatedRole.name} updated.` });
    return updatedRole;
  }

  async remove(id: string): Promise<void> {
    const result = await this.rolesRepository.delete(id);
    if (result.affected === 0) {
      throw new NotFoundException(`Le rôle avec l'ID '${id}' n'a pas été trouvé.`);
    }
    await this.auditService.log({ eventType: 'ROLE_DELETE', details: `Role with ID ${id} deleted.` });
  }
}
