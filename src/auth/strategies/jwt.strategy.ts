import { Injectable, UnauthorizedException } from '@nestjs/common';
import { PassportStrategy } from '@nestjs/passport';
import { ExtractJwt, Strategy } from 'passport-jwt';
import { ConfigService } from '@nestjs/config';
import { UsersService } from '../../users/users.service';
import { User } from 'src/users/entities/user.entity';

@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy) {
  constructor(
    private readonly configService: ConfigService,
    private readonly usersService: UsersService,
  ) {
    super({
      jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
      ignoreExpiration: false,
      secretOrKey: configService.get<string>('JWT_ACCESS_SECRET'),
    });
  }

  /**
   * Passport first verifies the JWT's signature and decodes the JSON.
   * It then invokes this `validate()` method passing the decoded JSON as its single parameter.
   * The return value of this method is attached to the Request object as `req.user`.
   */
  // FIX: This method must return a User entity. The error is fixed by refactoring users.service to return entities instead of DTOs.
  async validate(payload: { sub: string; email: string }): Promise<User> {
    const user = await this.usersService.findOneById(payload.sub);
    if (!user) {
      throw new UnauthorizedException('User not found.');
    }
    // Because of eager loading in the User entity, the role and its permissions are already loaded.
    return user;
  }
}