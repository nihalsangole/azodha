import {
  Injectable,
  NotFoundException,
  ConflictException,
  BadRequestException,
  Logger,
} from '@nestjs/common';
import { PatientRepository } from './patient.repository';
import { Patient } from './entities/patient.entity';
import { CreatePatientDto, UpdatePatientDto, PaginationDto } from '@app/shared';
import { PhiSanitizer } from '@app/common';

/**
 * Patient Service - Business Logic Layer
 * Handles all patient-related operations with PHI protection
 */
@Injectable()
export class PatientService {
  private readonly logger = new Logger(PatientService.name);

  constructor(private readonly patientRepository: PatientRepository) {}

  async create(
    createDto: CreatePatientDto,
    userId: string,
  ): Promise<Patient> {
    console.log('creating patient', createDto);
    console.log('user id', userId);
    
    // check if patient already exists
    const existingPatient = await this.patientRepository.findByEmail(
      createDto.email,
    );

    if (existingPatient) {
      console.log('patient already exists with email', createDto.email);
      throw new ConflictException('Patient with this email already exists');
    }

    // check if user already has a profile
    const existingUserPatient = await this.patientRepository.findByUserId(userId);
    if (existingUserPatient) {
      console.log('user already has patient profile', userId);
      throw new ConflictException('User already has a patient profile');
    }

    console.log('saving patient to db');
    const patient = await this.patientRepository.create({
      ...createDto,
      userId,
    });
    console.log('patient saved', patient.id);

    // Log patient creation (PHI-safe)
    this.logger.log(
      `Patient created: ${PhiSanitizer.createSafeLogObject({ id: patient.id })}`,
    );

    return patient;
  }

  async findOne(id: string): Promise<Patient> {
    console.log('finding patient by id', id);
    const patient = await this.patientRepository.findById(id);

    if (!patient) {
      console.log('patient not found', id);
      throw new NotFoundException('Patient not found');
    }
    console.log('patient found');

    return patient;
  }

  async findById(id: string): Promise<Patient> {
    return this.findOne(id);
  }

  async findByUserId(userId: string): Promise<Patient> {
    console.log('finding patient by user id', userId);
    const patient = await this.patientRepository.findByUserId(userId);

    if (!patient) {
      console.log('patient profile not found for user', userId);
      throw new NotFoundException('Patient profile not found for this user');
    }
    console.log('patient found for user');

    return patient;
  }

  async findAll(
    pagination: PaginationDto,
  ): Promise<{ data: Patient[]; total: number; page: number; limit: number }> {
    console.log('finding all patients', pagination);
    const { data, total } = await this.patientRepository.findAll(pagination);
    const { page = 1, limit = 10 } = pagination;
    console.log('found patients', data.length);

    return {
      data,
      total,
      page,
      limit,
    };
  }

  async update(id: string, updateDto: UpdatePatientDto): Promise<Patient> {
    console.log('updating patient', id);
    const patient = await this.findById(id);

    // check email conflicts if email is being updated
    if (updateDto.email && updateDto.email !== patient.email) {
      console.log('checking email conflict', updateDto.email);
      const existingPatient = await this.patientRepository.findByEmail(
        updateDto.email,
      );
      if (existingPatient) {
        console.log('email already in use');
        throw new ConflictException('Email already in use');
      }
    }

    console.log('saving update');
    const updated = await this.patientRepository.update(id, updateDto);
    console.log('patient updated succesfully');

    this.logger.log(
      `Patient updated: ${PhiSanitizer.createSafeLogObject({ id })}`,
    );

    return updated;
  }

  async remove(id: string, userId: string): Promise<void> {
    console.log('removing patient', id);
    const patient = await this.findById(id);

    console.log('soft deleting patient');
    await this.patientRepository.softDelete(id);
    console.log('patient deleted succesfully');

    this.logger.log(
      `Patient deleted: ${PhiSanitizer.createSafeLogObject({ id })}`,
    );
  }

  async delete(id: string): Promise<void> {
    return this.remove(id, '');
  }

  async search(query: string): Promise<Patient[]> {
    console.log('searching patients', query);
    // simple search implementation
    const patients = await this.patientRepository.findAll({ page: 1, limit: 100 });
    const filtered = patients.data.filter(p => 
      p.firstName.toLowerCase().includes(query.toLowerCase()) ||
      p.lastName.toLowerCase().includes(query.toLowerCase()) ||
      p.email.toLowerCase().includes(query.toLowerCase())
    );
    console.log('search results', filtered.length);
    return filtered;
  }

  async getStatistics(): Promise<{
    total: number;
    active: number;
  }> {
    console.log('getting statistics');
    const total = await this.patientRepository.count();
    // simplified for now

    return {
      total,
      active: total,
    };
  }
}

