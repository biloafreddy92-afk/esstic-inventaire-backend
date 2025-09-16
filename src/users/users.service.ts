import { Injectable, NotFoundException, ConflictException, BadRequestException, Inject } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { User, UserStatus } from './entities/user.entity';
import { CreateUserDto } from './dto/create-user.dto';
import { UpdateUserDto } from './dto/update-user.dto';
import * as bcrypt from 'bcrypt';
import { Role } from './entities/role.entity';
import { AuditService } from 'src/audit/audit.service';
import { ConfigService } from '@nestjs/config';

@Injectable()
export class UsersService {
  constructor(
    @InjectRepository(User)
    private usersRepository: Repository<User>,
    @InjectRepository(Role)
    private rolesRepository: Repository<Role>,
    private readonly auditService: AuditService,
    private readonly configService: ConfigService,
  ) {}

  private async hashPassword(password: string): Promise<string> {
    const saltRounds = this.configService.get<number>('BCRYPT_SALT_ROUNDS', 10);
    return bcrypt.hash(password, saltRounds);
  }

  // FIX: Removed DTO conversion methods. Service layer should work with and return entities.
  // The ClassSerializerInterceptor in the controller will handle response serialization.

  async create(createUserDto: CreateUserDto): Promise<User> {
    const { email, password, roleId, username } = createUserDto;

    const existingUser = await this.usersRepository.findOne({ where: { email } });
    if (existingUser) {
      throw new ConflictException('Un utilisateur avec cet email existe déjà.');
    }
    
    if (username) {
        const existingUsername = await this.usersRepository.findOne({ where: { username } });
        if (existingUsername) {
            throw new ConflictException('Un utilisateur avec ce nom d\'utilisateur existe déjà.');
        }
    }

    const role = await this.rolesRepository.findOne({ where: { id: roleId } });
    if (!role) {
      throw new BadRequestException(`Le rôle avec l'ID "${roleId}" n'existe pas.`);
    }

    const passwordHash = await this.hashPassword(password);

    const newUser = this.usersRepository.create({
      ...createUserDto,
      passwordHash,
      role,
    });

    const savedUser = await this.usersRepository.save(newUser);

    await this.auditService.log({ eventType: 'USER_CREATE', details: `User ${savedUser.email} created.`, userId: savedUser.id });

    // Re-fetch to include relations
    return this.usersRepository.findOne({ where: { id: savedUser.id }, relations: ['role', 'role.permissions'] });
  }

  async findAll(): Promise<User[]> {
    return this.usersRepository.find({ relations: ['role'] });
  }

  async findOneById(id: string): Promise<User> {
    const user = await this.usersRepository.findOne({ where: { id }, relations: ['role', 'role.permissions'] });
    if (!user) {
      throw new NotFoundException(`L'utilisateur avec l'ID "${id}" n'a pas été trouvé.`);
    }
    return user;
  }

  async findOneByEmail(email: string): Promise<User | undefined> {
    return this.usersRepository.findOne({ where: { email }, relations: ['role', 'role.permissions'] });
  }

  async update(id: string, updateUserDto: UpdateUserDto): Promise<User> {
    const user = await this.usersRepository.findOneBy({ id });
    if (!user) {
      throw new NotFoundException(`L'utilisateur avec l'ID "${id}" n'a pas été trouvé.`);
    }

    if (updateUserDto.email && updateUserDto.email !== user.email) {
      const existing = await this.usersRepository.findOneBy({ email: updateUserDto.email });
      if (existing) {
        throw new ConflictException('Cet email est déjà utilisé.');
      }
    }
    
    if (updateUserDto.username && updateUserDto.username !== user.username) {
        const existing = await this.usersRepository.findOneBy({ username: updateUserDto.username });
        if (existing) {
          throw new ConflictException('Ce nom d\'utilisateur est déjà utilisé.');
        }
    }

    if (updateUserDto.password) {
      user.passwordHash = await this.hashPassword(updateUserDto.password);
      delete updateUserDto.password;
    }

    if (updateUserDto.roleId) {
      const role = await this.rolesRepository.findOneBy({ id: updateUserDto.roleId });
      if (!role) {
        throw new BadRequestException(`Le rôle avec l'ID "${updateUserDto.roleId}" n'existe pas.`);
      }
      user.role = role;
      delete updateUserDto.roleId;
    }
    
    // Create a temporary object for the update that doesn't include password or roleId
    const { password, roleId, ...updateData } = updateUserDto;
    Object.assign(user, updateData);
    const updatedUser = await this.usersRepository.save(user);

    await this.auditService.log({ eventType: 'USER_UPDATE', details: `User ${updatedUser.email} updated.`, userId: updatedUser.id });

    // Re-fetch to get all relations correctly
    return this.usersRepository.findOne({ where: { id: updatedUser.id }, relations: ['role', 'role.permissions'] });
  }

  async remove(id: string): Promise<void> {
    const result = await this.usersRepository.delete(id);
    if (result.affected === 0) {
      throw new NotFoundException(`L'utilisateur avec l'ID "${id}" n'a pas été trouvé.`);
    }
    await this.auditService.log({ eventType: 'USER_DELETE', details: `User with ID ${id} deleted.` });
  }

  async handleFailedLogin(userId: string): Promise<void> {
    const user = await this.usersRepository.findOneBy({ id: userId });
    if (user) {
      user.failedLoginAttempts += 1;
      // Implement account locking logic if needed
      await this.usersRepository.save(user);
    }
  }

  async handleSuccessfulLogin(userId: string): Promise<void> {
    const user = await this.usersRepository.findOneBy({ id: userId });
    if (user) {
      user.failedLoginAttempts = 0;
      user.lastLoginAt = new Date();
      await this.usersRepository.save(user);
    }
  }
}