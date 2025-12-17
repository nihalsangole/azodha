import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, FindOptionsWhere } from 'typeorm';
import { Patient } from './entities/patient.entity';
import { CreatePatientDto, UpdatePatientDto, PaginationDto } from '@app/shared';

/**
 * Repository Pattern Implementation for Patient Entity
 * Provides data access layer abstraction
 */
@Injectable()
export class PatientRepository {
  constructor(
    @InjectRepository(Patient)
    private readonly repository: Repository<Patient>,
  ) {}

  async create(createDto: CreatePatientDto & { userId: string }): Promise<Patient> {
    const patient = this.repository.create(createDto);
    return this.repository.save(patient);
  }

  async findById(id: string): Promise<Patient | null> {
    return this.repository.findOne({
      where: { id },
      relations: ['user'],
    });
  }

  async findByUserId(userId: string): Promise<Patient | null> {
    return this.repository.findOne({
      where: { userId },
      relations: ['user'],
    });
  }

  async findByEmail(email: string): Promise<Patient | null> {
    return this.repository.findOne({
      where: { email },
    });
  }

  async findAll(
    pagination: PaginationDto,
  ): Promise<{ data: Patient[]; total: number }> {
    const { page = 1, limit = 10 } = pagination;
    const [data, total] = await this.repository.findAndCount({
      take: limit,
      skip: (page - 1) * limit,
      order: { createdAt: 'DESC' },
    });

    return { data, total };
  }

  async update(id: string, updateDto: UpdatePatientDto): Promise<Patient> {
    await this.repository.update(id, updateDto);
    return this.findById(id);
  }

  async softDelete(id: string): Promise<void> {
    await this.repository.softDelete(id);
  }

  async count(): Promise<number> {
    return this.repository.count();
  }

  async exists(criteria: FindOptionsWhere<Patient>): Promise<boolean> {
    const count = await this.repository.count({ where: criteria });
    return count > 0;
  }
}

