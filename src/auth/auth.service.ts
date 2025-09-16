import { Injectable, UnauthorizedException, Logger } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { UsersService } from '../users/users.service';
import { User, UserStatus } from '../users/entities/user.entity';
import * as bcrypt from 'bcrypt';
import { LoginDto } from './auth.controller';
import { AuditService } from 'src/audit/audit.service';

@Injectable()
export class AuthService {
  private readonly logger = new Logger(AuthService.name);

  constructor(
    private usersService: UsersService,
    private jwtService: JwtService,
    private auditService: AuditService,
  ) {}

  async login(loginDto: LoginDto, ipAddress?: string): Promise<{ accessToken: string }> {
    const { email, password } = loginDto;
    const user = await this.usersService.findOneByEmail(email);

    const isPasswordMatching = user ? await bcrypt.compare(password, user.passwordHash) : false;

    if (!user || !isPasswordMatching) {
      if (user) { // User exists, but password was wrong
        await this.usersService.handleFailedLogin(user.id);
        await this.auditService.log({ 
            userId: user.id, 
            eventType: 'LOGIN_FAILED', 
            details: `Failed login attempt.`, 
            ipAddress 
        });
      } else { // User does not exist
        await this.auditService.log({ 
            eventType: 'LOGIN_FAILED', 
            details: `Attempted login for non-existent user: ${email}`, 
            ipAddress 
        });
      }
      throw new UnauthorizedException('Identifiants invalides.');
    }

    // At this point, credentials are correct. Now, check account status.
    if (user.status === UserStatus.BLOCKED || user.status === UserStatus.DISABLED) {
      await this.auditService.log({ 
          userId: user.id, 
          eventType: 'LOGIN_FAILED', 
          details: `Attempted login for a ${user.status} account.`, 
          ipAddress 
      });
      throw new UnauthorizedException(`Votre compte est actuellement '${user.status}'. Veuillez contacter un administrateur.`);
    }

    // All checks passed, login is successful.
    await this.usersService.handleSuccessfulLogin(user.id);
    await this.auditService.log({ 
        userId: user.id, 
        eventType: 'LOGIN_SUCCESS', 
        details: `User logged in successfully.`, 
        ipAddress 
    });

    const payload = { email: user.email, sub: user.id, role: user.role?.name };
    return {
      accessToken: this.jwtService.sign(payload),
    };
  }
}
