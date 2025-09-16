import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, UpdateDateColumn, ManyToOne, JoinColumn, Unique } from 'typeorm';
import { Product } from '../../inventory/products/product.entity';
import { Service } from '../services/service.entity';
import { ApiProperty } from '@nestjs/swagger';

@Entity('service_stocks')
@Unique(['productId', 'serviceId'])
export class ServiceStock {
  @ApiProperty()
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @ApiProperty()
  @Column()
  quantity: number;

  @ApiProperty()
  @Column({ name: 'product_id' })
  productId: string;

  @ApiProperty()
  @Column({ name: 'service_id' })
  serviceId: string;

  @ManyToOne(() => Product, (product) => product.serviceStocks, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'product_id' })
  product: Product;

  @ManyToOne(() => Service, (service) => service.serviceStocks, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'service_id' })
  service: Service;

  @ApiProperty()
  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;

  @ApiProperty()
  @UpdateDateColumn({ name: 'updated_at' })
  updatedAt: Date;
}
