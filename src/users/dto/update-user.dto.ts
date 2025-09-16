import { IsEmail, IsString, IsOptional, MinLength, IsUUID, IsEnum } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';
import { UserStatus } from '../entities/user.entity';

export class UpdateUserDto {
  @ApiProperty({ example: 'updated.user@example.com', required: false })
  @IsEmail()
  @IsOptional()
  email?: string;

  @ApiProperty({ example: 'newstrongpassword123', description: 'New password (min 8 characters)', required: false })
  @IsString()
  @MinLength(8)
  @IsOptional()
  password?: string;

  @ApiProperty({ example: 'updated-username', required: false })
  @IsString()
  @IsOptional()
  username?: string;

  @ApiProperty({ example: 'd6c5b4a3-f2e1-d0c9-b8a7-f6e5d4c3b2a1', description: 'New role ID', required: false })
  @IsUUID()
  @IsOptional()
  roleId?: string;
  
  @ApiProperty({ enum: UserStatus, example: UserStatus.DISABLED, description: 'New user status', required: false })
  @IsEnum(UserStatus)
  @IsOptional()
  status?: UserStatus;
}
