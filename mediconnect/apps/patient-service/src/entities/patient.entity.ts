import { Entity, Column, Index, ManyToOne, JoinColumn } from 'typeorm';
import { BaseEntity, User } from '@app/common';

@Entity('patients')
@Index(['userId'], { unique: true })
@Index(['email'])
export class Patient extends BaseEntity {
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

  @Column({ type: 'date' })
  dateOfBirth: Date;

  @Column({ type: 'varchar', length: 20 })
  gender: string;

  @Column({ type: 'text' })
  address: string;

  @Column({ type: 'varchar', length: 100, nullable: true })
  insuranceProvider?: string;

  @Column({ type: 'varchar', length: 100, nullable: true })
  insuranceNumber?: string;

  @Column({ type: 'varchar', length: 100, nullable: true })
  emergencyContact?: string;

  @Column({ type: 'varchar', length: 20, nullable: true })
  emergencyPhone?: string;

  @Column({ type: 'varchar', length: 50, nullable: true })
  bloodGroup?: string;

  @Column({ type: 'text', nullable: true })
  allergies?: string;

  @Column({ type: 'text', nullable: true })
  medicalHistory?: string;

  @Column({ type: 'boolean', default: true })
  isActive: boolean;

  @ManyToOne(() => User)
  @JoinColumn({ name: 'userId' })
  user: User;
}

