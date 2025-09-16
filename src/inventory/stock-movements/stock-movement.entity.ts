import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, ManyToOne, JoinColumn } from 'typeorm';
import { Product } from '../products/product.entity';
import { User } from '../../users/entities/user.entity';
import { Service } from '../../services_management/services/service.entity';
import { ApiProperty } from '@nestjs/swagger';

export enum MovementType {
    IN = 'in',
    OUT = 'out',
}

@Entity('stock_movements')
export class StockMovement {
  @ApiProperty()
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @ApiProperty({ enum: MovementType })
  @Column()
  type: MovementType;

  @ApiProperty()
  @Column()
  quantity: number;

  @ApiProperty({ required: false })
  @Column({ nullable: true })
  reason: string;
  
  @ApiProperty()
  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;

  @ApiProperty()
  @Column({ name: 'product_id' })
  productId: string;

  @ManyToOne(() => Product, (product) => product.movements, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'product_id' })
  product: Product;

  @ApiProperty({ required: false })
  @Column({ name: 'user_id', nullable: true })
  userId: string;
  
  @ManyToOne(() => User, { onDelete: 'SET NULL', nullable: true })
  @JoinColumn({ name: 'user_id' })
  user: User;

  @ApiProperty({ required: false })
  @Column({ name: 'service_id', nullable: true })
  serviceId: string;

  @ManyToOne(() => Service, { onDelete: 'SET NULL', nullable: true })
  @JoinColumn({ name: 'service_id' })
  service: Service;
}
