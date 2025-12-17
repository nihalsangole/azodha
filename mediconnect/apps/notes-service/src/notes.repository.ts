import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { ClinicalNote } from './entities/clinical-note.entity';
import { CreateNoteDto, UpdateNoteDto, PaginationDto } from '@app/shared';

@Injectable()
export class NotesRepository {
  constructor(
    @InjectRepository(ClinicalNote)
    private readonly repository: Repository<ClinicalNote>,
  ) {}

  async create(createDto: CreateNoteDto): Promise<ClinicalNote> {
    const note = this.repository.create(createDto);
    return this.repository.save(note);
  }

  async findById(id: string): Promise<ClinicalNote | null> {
    return this.repository.findOne({ where: { id } });
  }

  async findByAppointmentId(appointmentId: string): Promise<ClinicalNote[]> {
    return this.repository.find({
      where: { appointmentId },
      order: { createdAt: 'DESC' },
    });
  }

  async findByPatientId(
    patientId: string,
    pagination: PaginationDto,
  ): Promise<{ data: ClinicalNote[]; total: number }> {
    const { page = 1, limit = 10 } = pagination;
    const [data, total] = await this.repository.findAndCount({
      where: { patientId },
      take: limit,
      skip: (page - 1) * limit,
      order: { createdAt: 'DESC' },
    });

    return { data, total };
  }

  async findByDoctorId(
    doctorId: string,
    pagination: PaginationDto,
  ): Promise<{ data: ClinicalNote[]; total: number }> {
    const { page = 1, limit = 10 } = pagination;
    const [data, total] = await this.repository.findAndCount({
      where: { doctorId },
      take: limit,
      skip: (page - 1) * limit,
      order: { createdAt: 'DESC' },
    });

    return { data, total };
  }

  async update(id: string, updateDto: UpdateNoteDto): Promise<ClinicalNote> {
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

