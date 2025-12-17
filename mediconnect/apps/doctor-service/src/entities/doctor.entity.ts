import { Entity, Column, Index, ManyToOne, JoinColumn } from 'typeorm';
import { BaseEntity, User } from '@app/common';

@Entity('doctors')
@Index(['userId'], { unique: true })
@Index(['email'])
@Index(['licenseNumber'], { unique: true })
export class Doctor extends BaseEntity {
  @Column({ type: 'uuid' })
  userId: string;

  @Column({ type: 'varchar', length: 100 })
  firstName: string;

  @Column({ type: 'varchar', length: 100 })
  lastName: string;

  @Column({ type: 'varchar', length: 255, unique: true })
  email: string;

  @Column({ type: 'varchar', length: 20 })
  phone: string;

  @Column({ type: 'varchar', length: 100 })
  specialization: string;

  @Column({ type: 'varchar', length: 50, unique: true })
  licenseNumber: string;

  @Column({ type: 'jsonb', nullable: true })
  qualifications?: string[];

  @Column({ type: 'varchar', length: 100, nullable: true })
  department?: string;

  @Column({ type: 'text', nullable: true })
  bio?: string;

  @Column({ type: 'decimal', precision: 10, scale: 2, nullable: true })
  consultationFee?: number;

  @Column({ type: 'int', default: 0 })
  experienceYears: number;

  @Column({ type: 'boolean', default: true })
  isAvailable: boolean;

  @Column({ type: 'boolean', default: true })
  isActive: boolean;

  @ManyToOne(() => User)
  @JoinColumn({ name: 'userId' })
  user: User;
}

