import { IsString, IsArray, IsOptional } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class UpdateRoleDto {
  @ApiProperty({ example: 'Inventory Manager', required: false })
  @IsString()
  @IsOptional()
  name?: string;

  @ApiProperty({ example: 'Manages all inventory-related tasks', required: false })
  @IsString()
  @IsOptional()
  description?: string;

  @ApiProperty({
    example: ['MANAGE_INVENTORY'],
    isArray: true,
    required: false,
  })
  @IsArray()
  @IsString({ each: true })
  @IsOptional()
  permissions?: string[];
}
