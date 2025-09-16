import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { TypeOrmModuleOptions, TypeOrmOptionsFactory } from '@nestjs/typeorm';

@Injectable()
export class TypeOrmConfigService implements TypeOrmOptionsFactory {
  constructor(private configService: ConfigService) {}

  createTypeOrmOptions(): TypeOrmModuleOptions {
    // FIX: Replaced __dirname with environment-aware paths to resolve compilation errors.
    // This approach determines file paths based on whether the app is running in production (dist) or development (src).
    const isProduction = this.configService.get<string>('NODE_ENV') === 'production';

    return {
      type: 'postgres',
      host: this.configService.get<string>('DB_HOST'),
      port: this.configService.get<number>('DB_PORT'),
      username: this.configService.get<string>('DB_USERNAME'),
      password: this.configService.get<string>('DB_PASSWORD'),
      database: this.configService.get<string>('DB_DATABASE'),
      entities: [isProduction ? 'dist/**/*.entity.js' : 'src/**/*.entity.ts'],
      migrations: [isProduction ? 'dist/database/migrations/*.js' : 'src/database/migrations/*.ts'],
      migrationsTableName: 'migrations',
      synchronize: this.configService.get<boolean>('DB_SYNC', false), // Should be false in production
      logging: this.configService.get<boolean>('DB_LOGGING', true),
    };
  }
}
