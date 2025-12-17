import { MigrationInterface, QueryRunner } from 'typeorm';

export class InitialSchema1705000000000 implements MigrationInterface {
  name = 'InitialSchema1705000000000';

  public async up(queryRunner: QueryRunner): Promise<void> {
    // Create UUID extension
    await queryRunner.query(`CREATE EXTENSION IF NOT EXISTS "uuid-ossp"`);

    // Users table
    await queryRunner.query(`
      CREATE TABLE "users" (
        "id" uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
        "email" varchar(255) UNIQUE NOT NULL,
        "password" varchar(255) NOT NULL,
        "role" varchar(50) NOT NULL DEFAULT 'patient',
        "firstName" varchar(100) NOT NULL,
        "lastName" varchar(100) NOT NULL,
        "isActive" boolean NOT NULL DEFAULT true,
        "lastLoginAt" timestamp,
        "failedLoginAttempts" integer NOT NULL DEFAULT 0,
        "lockedUntil" timestamp,
        "createdAt" timestamp NOT NULL DEFAULT now(),
        "updatedAt" timestamp NOT NULL DEFAULT now(),
        "deletedAt" timestamp
      )
    `);

    await queryRunner.query(`CREATE INDEX "IDX_users_email" ON "users" ("email")`);

    // Patients table
    await queryRunner.query(`
      CREATE TABLE "patients" (
        "id" uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
        "userId" uuid NOT NULL UNIQUE REFERENCES "users"("id") ON DELETE CASCADE,
        "firstName" varchar(100) NOT NULL,
        "lastName" varchar(100) NOT NULL,
        "email" varchar(255) UNIQUE NOT NULL,
        "phone" varchar(20) NOT NULL,
        "dateOfBirth" date NOT NULL,
        "gender" varchar(20) NOT NULL,
        "address" text NOT NULL,
        "insuranceProvider" varchar(100),
        "insuranceNumber" varchar(100),
        "emergencyContact" varchar(100),
        "emergencyPhone" varchar(20),
        "bloodGroup" varchar(50),
        "allergies" text,
        "medicalHistory" text,
        "isActive" boolean NOT NULL DEFAULT true,
        "createdAt" timestamp NOT NULL DEFAULT now(),
        "updatedAt" timestamp NOT NULL DEFAULT now(),
        "deletedAt" timestamp
      )
    `);

    await queryRunner.query(`CREATE INDEX "IDX_patients_userId" ON "patients" ("userId")`);
    await queryRunner.query(`CREATE INDEX "IDX_patients_email" ON "patients" ("email")`);

    // Doctors table
    await queryRunner.query(`
      CREATE TABLE "doctors" (
        "id" uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
        "userId" uuid NOT NULL UNIQUE REFERENCES "users"("id") ON DELETE CASCADE,
        "firstName" varchar(100) NOT NULL,
        "lastName" varchar(100) NOT NULL,
        "email" varchar(255) UNIQUE NOT NULL,
        "phone" varchar(20) NOT NULL,
        "specialization" varchar(100) NOT NULL,
        "licenseNumber" varchar(50) UNIQUE NOT NULL,
        "qualifications" jsonb,
        "department" varchar(100),
        "bio" text,
        "consultationFee" decimal(10,2),
        "experienceYears" integer NOT NULL DEFAULT 0,
        "isAvailable" boolean NOT NULL DEFAULT true,
        "isActive" boolean NOT NULL DEFAULT true,
        "createdAt" timestamp NOT NULL DEFAULT now(),
        "updatedAt" timestamp NOT NULL DEFAULT now(),
        "deletedAt" timestamp
      )
    `);

    await queryRunner.query(`CREATE INDEX "IDX_doctors_userId" ON "doctors" ("userId")`);
    await queryRunner.query(`CREATE INDEX "IDX_doctors_email" ON "doctors" ("email")`);
    await queryRunner.query(`CREATE INDEX "IDX_doctors_licenseNumber" ON "doctors" ("licenseNumber")`);

    // Appointments table
    await queryRunner.query(`
      CREATE TABLE "appointments" (
        "id" uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
        "patientId" uuid NOT NULL,
        "doctorId" uuid NOT NULL,
        "appointmentDate" timestamp NOT NULL,
        "status" varchar(50) NOT NULL DEFAULT 'scheduled',
        "reason" text,
        "notes" text,
        "durationMinutes" integer NOT NULL DEFAULT 30,
        "cancellationReason" text,
        "confirmedAt" timestamp,
        "completedAt" timestamp,
        "cancelledAt" timestamp,
        "metadata" jsonb,
        "createdAt" timestamp NOT NULL DEFAULT now(),
        "updatedAt" timestamp NOT NULL DEFAULT now(),
        "deletedAt" timestamp
      )
    `);

    await queryRunner.query(`CREATE INDEX "IDX_appointments_patientId" ON "appointments" ("patientId")`);
    await queryRunner.query(`CREATE INDEX "IDX_appointments_doctorId" ON "appointments" ("doctorId")`);
    await queryRunner.query(`CREATE INDEX "IDX_appointments_appointmentDate" ON "appointments" ("appointmentDate")`);
    await queryRunner.query(`CREATE INDEX "IDX_appointments_status" ON "appointments" ("status")`);

    // Clinical Notes table
    await queryRunner.query(`
      CREATE TABLE "clinical_notes" (
        "id" uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
        "appointmentId" uuid NOT NULL,
        "patientId" uuid NOT NULL,
        "doctorId" uuid NOT NULL,
        "type" varchar(50) NOT NULL DEFAULT 'general',
        "title" varchar(200) NOT NULL,
        "content" text NOT NULL,
        "diagnosis" text,
        "prescription" text,
        "followUpInstructions" text,
        "vitals" jsonb,
        "labResults" jsonb,
        "isConfidential" boolean NOT NULL DEFAULT false,
        "attachments" text,
        "reviewedAt" timestamp,
        "reviewedBy" uuid,
        "createdAt" timestamp NOT NULL DEFAULT now(),
        "updatedAt" timestamp NOT NULL DEFAULT now(),
        "deletedAt" timestamp
      )
    `);

    await queryRunner.query(`CREATE INDEX "IDX_clinical_notes_patientId" ON "clinical_notes" ("patientId")`);
    await queryRunner.query(`CREATE INDEX "IDX_clinical_notes_doctorId" ON "clinical_notes" ("doctorId")`);
    await queryRunner.query(`CREATE INDEX "IDX_clinical_notes_appointmentId" ON "clinical_notes" ("appointmentId")`);
    await queryRunner.query(`CREATE INDEX "IDX_clinical_notes_type" ON "clinical_notes" ("type")`);

    // Audit Logs table
    await queryRunner.query(`
      CREATE TABLE "audit_logs" (
        "id" uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
        "action" varchar(100) NOT NULL,
        "userId" uuid,
        "userEmail" varchar(255),
        "userRole" varchar(50),
        "targetEntity" varchar(100),
        "targetId" uuid,
        "oldValues" jsonb,
        "newValues" jsonb,
        "ipAddress" varchar(50),
        "userAgent" text,
        "status" varchar(20) NOT NULL DEFAULT 'SUCCESS',
        "errorMessage" text,
        "metadata" jsonb,
        "correlationId" varchar(100),
        "createdAt" timestamp NOT NULL DEFAULT now(),
        "updatedAt" timestamp NOT NULL DEFAULT now(),
        "deletedAt" timestamp
      )
    `);

    await queryRunner.query(`CREATE INDEX "IDX_audit_logs_userId" ON "audit_logs" ("userId")`);
    await queryRunner.query(`CREATE INDEX "IDX_audit_logs_action" ON "audit_logs" ("action")`);
    await queryRunner.query(`CREATE INDEX "IDX_audit_logs_createdAt" ON "audit_logs" ("createdAt")`);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`DROP TABLE IF EXISTS "audit_logs"`);
    await queryRunner.query(`DROP TABLE IF EXISTS "clinical_notes"`);
    await queryRunner.query(`DROP TABLE IF EXISTS "appointments"`);
    await queryRunner.query(`DROP TABLE IF EXISTS "doctors"`);
    await queryRunner.query(`DROP TABLE IF EXISTS "patients"`);
    await queryRunner.query(`DROP TABLE IF EXISTS "users"`);
  }
}

