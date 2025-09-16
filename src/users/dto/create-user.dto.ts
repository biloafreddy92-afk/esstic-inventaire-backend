import { IsEmail, IsString, IsNotEmpty, MinLength, IsUUID, IsOptional, IsEnum } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';
import { UserStatus } from '../entities/user.entity';

export class CreateUserDto {
  @ApiProperty({ example: 'new.user@example.com', description: 'User\'s email address (must be unique)' })
  @IsEmail()
  @IsNotEmpty()
  email: string;

  @ApiProperty({ example: 'strongpassword123', description: 'User\'s password (min 8 characters)' })
  @IsString()
  @IsNotEmpty()
  @MinLength(8)
  password: string;

  @ApiProperty({ example: 'optional-username', description: 'Optional unique username', required: false })
  @IsString()
  @IsOptional()
  username?: string;

  @ApiProperty({ example: 'a1b2c3d4-e5f6-a7b8-c9d0-e1f2a3b4c5d6', description: 'ID of the role to assign' })
  @IsUUID()
  @IsNotEmpty()
  roleId: string;

  @ApiProperty({ enum: UserStatus, example: UserStatus.ACTIVE, description: 'User status', required: false })
  @IsEnum(UserStatus)
  @IsOptional()
  status?: UserStatus;
}
