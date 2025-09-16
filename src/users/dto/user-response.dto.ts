import { OmitType } from '@nestjs/swagger';
import { User } from '../entities/user.entity';

/**
 * DTO for user data returned by the API.
 * Excludes sensitive fields like password hash.
 */
export class UserResponseDto extends OmitType(User, ['passwordHash'] as const) {}
