import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, FindOptionsWhere } from 'typeorm';
import { Doctor } from './entities/doctor.entity';
import { CreateDoctorDto, UpdateDoctorDto, PaginationDto } from '@app/shared';

@Injectable()
export class DoctorRepository {
  constructor(
    @InjectRepository(Doctor)
    private readonly repository: Repository<Doctor>,
  ) {}

  async create(createDto: CreateDoctorDto & { userId: string }): Promise<Doctor> {
    const doctor = this.repository.create(createDto);
    return this.repository.save(doctor);
  }

  async findById(id: string): Promise<Doctor | null> {
    return this.repository.findOne({
      where: { id },
      relations: ['user'],
    });
  }

  async findByUserId(userId: string): Promise<Doctor | null> {
    return this.repository.findOne({
      where: { userId },
      relations: ['user'],
    });
  }

  async findByEmail(email: string): Promise<Doctor | null> {
    return this.repository.findOne({ where: { email } });
  }

  async findByLicenseNumber(licenseNumber: string): Promise<Doctor | null> {
    return this.repository.findOne({ where: { licenseNumber } });
  }

  async findAll(pagination: PaginationDto): Promise<{ data: Doctor[]; total: number }> {
    const { page = 1, limit = 10 } = pagination;
    const [data, total] = await this.repository.findAndCount({
      where: { isActive: true },
      take: limit,
      skip: (page - 1) * limit,
      order: { createdAt: 'DESC' },
    });

    return { data, total };
  }

  async findAvailable(pagination: PaginationDto): Promise<{ data: Doctor[]; total: number }> {
    const { page = 1, limit = 10 } = pagination;
    const [data, total] = await this.repository.findAndCount({
      where: { isAvailable: true, isActive: true },
      take: limit,
      skip: (page - 1) * limit,
    });

    return { data, total };
  }

  async update(id: string, updateDto: UpdateDoctorDto): Promise<Doctor> {
    await this.repository.update(id, updateDto);
    return this.findById(id);
  }

  async softDelete(id: string): Promise<void> {
    await this.repository.softDelete(id);
  }

  async count(): Promise<number> {
    return this.repository.count();
  }
}

