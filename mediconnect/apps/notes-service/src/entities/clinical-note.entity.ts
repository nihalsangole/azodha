import { Entity, Column, Index } from 'typeorm';
import { BaseEntity } from '@app/common';
import { NoteType } from '@app/shared';

/**
 * Clinical Note Entity - Highly Sensitive PHI
 * All access to this entity must be logged and audited
 */
@Entity('clinical_notes')
@Index(['patientId'])
@Index(['doctorId'])
@Index(['appointmentId'])
@Index(['type'])
export class ClinicalNote extends BaseEntity {
  @Column({ type: 'uuid' })
  appointmentId: string;

  @Column({ type: 'uuid' })
  patientId: string;

  @Column({ type: 'uuid' })
  doctorId: string;

  @Column({
    type: 'enum',
    enum: NoteType,
    default: NoteType.GENERAL,
  })
  type: NoteType;

  @Column({ type: 'varchar', length: 200 })
  title: string;

  @Column({ type: 'text' })
  content: string;

  @Column({ type: 'text', nullable: true })
  diagnosis?: string;

  @Column({ type: 'text', nullable: true })
  prescription?: string;

  @Column({ type: 'text', nullable: true })
  followUpInstructions?: string;

  @Column({ type: 'jsonb', nullable: true })
  vitals?: {
    bloodPressure?: string;
    heartRate?: number;
    temperature?: number;
    weight?: number;
    height?: number;
  };

  @Column({ type: 'jsonb', nullable: true })
  labResults?: Record<string, any>;

  @Column({ type: 'boolean', default: false })
  isConfidential: boolean;

  @Column({ type: 'text', nullable: true })
  attachments?: string;

  @Column({ type: 'timestamp', nullable: true })
  reviewedAt?: Date;

  @Column({ type: 'uuid', nullable: true })
  reviewedBy?: string;
}

