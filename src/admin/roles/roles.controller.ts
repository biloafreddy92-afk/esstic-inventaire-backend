import { Controller, Get, Post, Body, Patch, Param, Delete, UseGuards, ParseUUIDPipe, HttpCode, HttpStatus } from '@nestjs/common';
import { RolesService } from './roles.service';
import { CreateRoleDto } from './dto/create-role.dto';
import { UpdateRoleDto } from './dto/update-role.dto';
import { ApiTags, ApiBearerAuth, ApiOperation, ApiResponse } from '@nestjs/swagger';
import { JwtAuthGuard } from '../../auth/guards/jwt-auth.guard';
import { PermissionsGuard } from '../../auth/guards/permissions.guard';
import { Permissions } from '../../auth/decorators/permissions.decorator';
import { Role } from 'src/users/entities/role.entity';

@ApiTags('Roles')
@ApiBearerAuth()
@Controller('admin/roles')
@UseGuards(JwtAuthGuard, PermissionsGuard)
export class RolesController {
  constructor(private readonly rolesService: RolesService) {}

  @Post()
  @Permissions('MANAGE_USERS_AND_ROLES')
  @ApiOperation({ summary: 'Create a new role (Admin)' })
  @ApiResponse({ status: 201, description: 'The role has been successfully created.', type: Role })
  create(@Body() createRoleDto: CreateRoleDto): Promise<Role> {
    return this.rolesService.create(createRoleDto);
  }

  @Get()
  @Permissions('MANAGE_USERS_AND_ROLES')
  @ApiOperation({ summary: 'Get all roles (Admin)' })
  @ApiResponse({ status: 200, description: 'List of all roles.', type: [Role] })
  findAll(): Promise<Role[]> {
    return this.rolesService.findAll();
  }

  @Get(':id')
  @Permissions('MANAGE_USERS_AND_ROLES')
  @ApiOperation({ summary: 'Get a single role by ID (Admin)' })
  @ApiResponse({ status: 200, description: 'Role details.', type: Role })
  findOne(@Param('id', ParseUUIDPipe) id: string): Promise<Role> {
    return this.rolesService.findOne(id);
  }

  @Patch(':id')
  @Permissions('MANAGE_USERS_AND_ROLES')
  @ApiOperation({ summary: 'Update a role (Admin)' })
  @ApiResponse({ status: 200, description: 'The role has been successfully updated.', type: Role })
  update(@Param('id', ParseUUIDPipe) id: string, @Body() updateRoleDto: UpdateRoleDto): Promise<Role> {
    return this.rolesService.update(id, updateRoleDto);
  }

  @Delete(':id')
  @Permissions('MANAGE_USERS_AND_ROLES')
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({ summary: 'Delete a role (Admin)' })
  @ApiResponse({ status: 204, description: 'The role has been successfully deleted.' })
  remove(@Param('id', ParseUUIDPipe) id: string): Promise<void> {
    return this.rolesService.remove(id);
  }
}
