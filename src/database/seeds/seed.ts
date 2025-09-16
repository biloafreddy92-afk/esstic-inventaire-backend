/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { NestFactory } from '@nestjs/core';
import { AppModule } from '../../app.module';
import { DataSource } from 'typeorm';
import { Permission } from '../../users/entities/permission.entity';
import { Role } from '../../users/entities/role.entity';
import { User, UserStatus } from '../../users/entities/user.entity';
import { Category } from '../../inventory/categories/category.entity';
import { Supplier } from '../../inventory/suppliers/supplier.entity';
import { Product } from '../../inventory/products/product.entity';
import { Service } from '../../services_management/services/service.entity';
import * as bcrypt from 'bcrypt';
import { ConfigService } from '@nestjs/config';

async function seed() {
  const app = await NestFactory.createApplicationContext(AppModule);
  const dataSource = app.get(DataSource);
  const configService = app.get(ConfigService);
  const saltRounds = configService.get<number>('BCRYPT_SALT_ROUNDS', 10);
  
  console.log('Starting seeding process...');

  // Using query runners for transactional integrity
  const queryRunner = dataSource.createQueryRunner();
  await queryRunner.connect();
  await queryRunner.startTransaction();

  try {
    // Clear existing data in order
    await queryRunner.manager.query('TRUNCATE "user_logs" RESTART IDENTITY CASCADE;');
    await queryRunner.manager.query('TRUNCATE "stock_movements" RESTART IDENTITY CASCADE;');
    await queryRunner.manager.query('TRUNCATE "service_stocks" RESTART IDENTITY CASCADE;');
    await queryRunner.manager.query('TRUNCATE "products" RESTART IDENTITY CASCADE;');
    await queryRunner.manager.query('TRUNCATE "categories" RESTART IDENTITY CASCADE;');
    await queryRunner.manager.query('TRUNCATE "suppliers" RESTART IDENTITY CASCADE;');
    await queryRunner.manager.query('TRUNCATE "services" RESTART IDENTITY CASCADE;');
    await queryRunner.manager.query('TRUNCATE "users" RESTART IDENTITY CASCADE;');
    await queryRunner.manager.query('TRUNCATE "role_permissions" RESTART IDENTITY CASCADE;');
    await queryRunner.manager.query('TRUNCATE "roles" RESTART IDENTITY CASCADE;');
    await queryRunner.manager.query('TRUNCATE "permissions" RESTART IDENTITY CASCADE;');
    console.log('Cleared existing data.');

    // 1. Create Permissions
    const permissionsData = [
      { name: 'MANAGE_USERS_AND_ROLES', description: 'Gérer les utilisateurs et les rôles' },
      { name: 'VIEW_AUDIT_LOG', description: 'Consulter le journal d\'audit' },
      { name: 'MANAGE_INVENTORY', description: 'Gérer l\'inventaire (ajouter, modifier, supprimer)' },
      { name: 'VIEW_INVENTORY', description: 'Consulter l\'inventaire' },
    ];
    const permissions = await queryRunner.manager.save(Permission, permissionsData);
    console.log('Permissions created.');

    // 2. Create Roles
    const rolesData = [
      { name: 'Contrôleur', permissions: permissions }, // Admin has all permissions
      { name: 'Comptable', permissions: permissions.filter(p => p.name === 'VIEW_INVENTORY') },
      { name: 'Magasinier', permissions: permissions.filter(p => ['MANAGE_INVENTORY', 'VIEW_INVENTORY'].includes(p.name)) },
    ];
    const roles = await queryRunner.manager.save(Role, rolesData);
    const adminRole = roles.find(r => r.name === 'Contrôleur')!;
    console.log('Roles created.');

    // 3. Create Admin Users
    const adminPasswordHash = await bcrypt.hash('password', saltRounds);
    const freddyPasswordHash = await bcrypt.hash('password', saltRounds);

    const usersToCreate = [
        {
          email: 'admin@esstic.com',
          username: 'admin',
          passwordHash: adminPasswordHash,
          role: adminRole,
          status: UserStatus.ACTIVE,
          failedLoginAttempts: 0,
        },
        {
          email: 'biloafreddy92@gmail.com',
          username: 'freddy',
          passwordHash: freddyPasswordHash,
          role: adminRole,
          status: UserStatus.ACTIVE,
          failedLoginAttempts: 0,
        }
    ];
    
    await queryRunner.manager.save(User, usersToCreate);
    console.log('Admin and new user created.');


    // 4. Create Categories
    const categoriesData = [
        { name: 'Ordinateurs Portables' }, { name: 'Imprimantes' }, { name: 'Scanners' },
        { name: 'Matériel Réseau' }, { name: 'Consommables' }, { name: 'Mobilier de bureau' }
    ];
    const categories = await queryRunner.manager.save(Category, categoriesData);
    console.log('Categories created.');

    // 5. Create Suppliers
    const suppliersData = [
      { name: 'InfoTech Distribution', contactPerson: 'Jean Dupont', email: 'contact@infotech.cm', phone: '+237699887766' },
      { name: 'Bureau Pro', contactPerson: 'Marie Claire', email: 'ventes@bureaupro.cm', phone: '+237677554433' },
    ];
    const suppliers = await queryRunner.manager.save(Supplier, suppliersData);
    console.log('Suppliers created.');

    // 6. Create Products
    const productsData = [
        { name: 'Laptop HP ProBook 450 G9', sku: 'HP-PB450G9-I5', quantity: 15, lowStockThreshold: 5, purchasePrice: 450000, category: categories[0], supplier: suppliers[0] },
        { name: 'Imprimante Laser HP LaserJet Pro M404dn', sku: 'HP-LJPM404DN', quantity: 8, lowStockThreshold: 3, purchasePrice: 150000, category: categories[1], supplier: suppliers[0] },
        { name: 'Cartouche de Toner HP 59A', sku: 'HP-CF259A', quantity: 50, lowStockThreshold: 10, purchasePrice: 65000, category: categories[4], supplier: suppliers[0] },
        { name: 'Routeur Wi-Fi TP-Link Archer C80', sku: 'TPL-ARCHERC80', quantity: 12, lowStockThreshold: 4, purchasePrice: 45000, category: categories[3], supplier: suppliers[0] },
        { name: 'Chaise de Bureau Ergonomique', sku: 'BP-CHAIR-ERG', quantity: 25, lowStockThreshold: 5, purchasePrice: 85000, category: categories[5], supplier: suppliers[1] },
    ];
    await queryRunner.manager.save(Product, productsData as any);
    console.log('Products created.');
    
    // 7. Create Services
    const servicesData = [
        { name: 'Direction' }, { name: 'Service Informatique' },
        { name: 'Scolarité' }, { name: 'Bibliothèque' },
    ];
    await queryRunner.manager.save(Service, servicesData);
    console.log('Services created.');

    await queryRunner.commitTransaction();
    console.log('Seeding completed successfully!');
  } catch (error) {
    console.error('Seeding failed:', error);
    await queryRunner.rollbackTransaction();
  } finally {
    await queryRunner.release();
    await app.close();
  }
}

seed();