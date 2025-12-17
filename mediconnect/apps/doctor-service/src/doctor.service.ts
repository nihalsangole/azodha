import {
  Injectable,
  NotFoundException,
  ConflictException,
  Logger,
} from '@nestjs/common';
import { DoctorRepository } from './doctor.repository';
import { Doctor } from './entities/doctor.entity';
import { CreateDoctorDto, UpdateDoctorDto, PaginationDto } from '@app/shared';
import { PhiSanitizer } from '@app/common';

@Injectable()
export class DoctorService {
  private readonly logger = new Logger(DoctorService.name);

  constructor(private readonly doctorRepository: DoctorRepository) {}

  async create(createDto: CreateDoctorDto, userId: string): Promise<Doctor> {
    console.log('creating doctor', createDto);
    console.log('user id', userId);
    
    const existingEmail = await this.doctorRepository.findByEmail(createDto.email);
    if (existingEmail) {
      console.log('doctor email already exists', createDto.email);
      throw new ConflictException('Doctor with this email already exists');
    }

    const existingLicense = await this.doctorRepository.findByLicenseNumber(
      createDto.licenseNumber,
    );
    if (existingLicense) {
      console.log('license already registered', createDto.licenseNumber);
      throw new ConflictException('License number already registered');
    }

    const existingUser = await this.doctorRepository.findByUserId(userId);
    if (existingUser) {
      console.log('user already has doctor profile');
      throw new ConflictException('User already has a doctor profile');
    }

    console.log('saving doctor to db');
    const doctor = await this.doctorRepository.create({ ...createDto, userId });
    console.log('doctor saved', doctor.id);

    this.logger.log(
      `Doctor created: ${PhiSanitizer.createSafeLogObject({ id: doctor.id })}`,
    );

    return doctor;
  }

  async findById(id: string): Promise<Doctor> {
    console.log('finding doctor by id', id);
    const doctor = await this.doctorRepository.findById(id);
    if (!doctor) {
      console.log('doctor not found', id);
      throw new NotFoundException('Doctor not found');
    }
    console.log('doctor found');
    return doctor;
  }

  async findByUserId(userId: string): Promise<Doctor> {
    console.log('finding doctor by user id', userId);
    const doctor = await this.doctorRepository.findByUserId(userId);
    if (!doctor) {
      console.log('doctor profile not found');
      throw new NotFoundException('Doctor profile not found for this user');
    }
    return doctor;
  }

  async findAll(pagination: PaginationDto): Promise<{
    data: Doctor[];
    total: number;
    page: number;
    limit: number;
  }> {
    console.log('finding all doctors', pagination);
    const { data, total } = await this.doctorRepository.findAll(pagination);
    const { page = 1, limit = 10 } = pagination;
    console.log('found doctors', data.length);
    return { data, total, page, limit };
  }

  async findAvailable(pagination: PaginationDto): Promise<{
    data: Doctor[];
    total: number;
    page: number;
    limit: number;
  }> {
    const { data, total } = await this.doctorRepository.findAvailable(pagination);
    const { page = 1, limit = 10 } = pagination;
    return { data, total, page, limit };
  }

  async update(id: string, updateDto: UpdateDoctorDto): Promise<Doctor> {
    const doctor = await this.findById(id);

    if (updateDto.email && updateDto.email !== doctor.email) {
      const existing = await this.doctorRepository.findByEmail(updateDto.email);
      if (existing) {
        throw new ConflictException('Email already in use');
      }
    }

    if (updateDto.licenseNumber && updateDto.licenseNumber !== doctor.licenseNumber) {
      const existing = await this.doctorRepository.findByLicenseNumber(
        updateDto.licenseNumber,
      );
      if (existing) {
        throw new ConflictException('License number already registered');
      }
    }

    const updated = await this.doctorRepository.update(id, updateDto);
    this.logger.log(`Doctor updated: ${PhiSanitizer.createSafeLogObject({ id })}`);

    return updated;
  }

  async delete(id: string): Promise<void> {
    await this.findById(id);
    await this.doctorRepository.softDelete(id);
    this.logger.log(`Doctor deleted: ${PhiSanitizer.createSafeLogObject({ id })}`);
  }

  async getStatistics(): Promise<{
    total: number;
    available: number;
  }> {
    const total = await this.doctorRepository.count();
    const { total: available } = await this.doctorRepository.findAvailable({
      page: 1,
      limit: 1,
    });

    return { total, available };
  }
}

