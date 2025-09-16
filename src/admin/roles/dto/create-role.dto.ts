import { IsString, IsNotEmpty, IsArray, IsOptional } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class CreateRoleDto {
  @ApiProperty({ example: 'Manager', description: 'The name of the role' })
  @IsString()
  @IsNotEmpty()
  name: string;

  @ApiProperty({ example: 'Manages inventory and views audit logs', description: 'A brief description of the role', required: false })
  @IsString()
  @IsOptional()
  description?: string;

  @ApiProperty({
    example: ['MANAGE_INVENTORY', 'VIEW_AUDIT_LOG'],
    description: 'A list of permission names assigned to the role',
    isArray: true,
  })
  @IsArray()
  @IsString({ each: true })
  permissions: string[];
}
