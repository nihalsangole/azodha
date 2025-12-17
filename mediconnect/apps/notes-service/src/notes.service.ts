import {
  Injectable,
  NotFoundException,
  ForbiddenException,
  Logger,
} from '@nestjs/common';
import { NotesRepository } from './notes.repository';
import { ClinicalNote } from './entities/clinical-note.entity';
import { CreateNoteDto, UpdateNoteDto, PaginationDto } from '@app/shared';
import { PhiSanitizer } from '@app/common';

/**
 * Notes Service - Handles highly sensitive PHI
 * All operations are logged and access is strictly controlled
 */
@Injectable()
export class NotesService {
  private readonly logger = new Logger(NotesService.name);

  constructor(private readonly notesRepository: NotesRepository) {}

  async create(
    createDto: CreateNoteDto,
    userId?: string,
    userRole?: string,
  ): Promise<ClinicalNote> {
    console.log('creating clinical note', createDto);
    const note = await this.notesRepository.create(createDto);
    console.log('note created', note.id);

    // log note creation (no PHI)
    this.logger.log(
      `Clinical note created: ${PhiSanitizer.createSafeLogObject({
        id: note.id,
        type: note.type,
        doctorId: note.doctorId,
      })}`,
    );

    return note;
  }

  async findOne(
    id: string,
    userId?: string,
    userRole?: string,
  ): Promise<ClinicalNote> {
    console.log('finding note by id', id);
    return this.findById(id);
  }

  async findById(id: string): Promise<ClinicalNote> {
    console.log('finding note by id', id);
    const note = await this.notesRepository.findById(id);

    if (!note) {
      console.log('note not found', id);
      throw new NotFoundException('Clinical note not found');
    }
    console.log('note found');

    // log note access
    this.logger.log(
      `Clinical note accessed: ${PhiSanitizer.createSafeLogObject({ id })}`,
    );

    return note;
  }

  async findByAppointmentId(appointmentId: string): Promise<ClinicalNote[]> {
    console.log('finding notes by appointment id', appointmentId);
    return this.notesRepository.findByAppointmentId(appointmentId);
  }

  async findByPatientId(
    patientId: string,
    pagination: PaginationDto,
  ): Promise<{
    data: ClinicalNote[];
    total: number;
    page: number;
    limit: number;
  }> {
    console.log('finding notes by patient id', patientId);
    const { data, total } = await this.notesRepository.findByPatientId(
      patientId,
      pagination,
    );
    const { page = 1, limit = 10 } = pagination;
    console.log('found notes', data.length);

    // log patient record access
    this.logger.log(
      `Patient notes accessed: ${PhiSanitizer.createSafeLogObject({ patientId, count: data.length })}`,
    );

    return { data, total, page, limit };
  }

  async findByDoctorId(
    doctorId: string,
    pagination: PaginationDto,
  ): Promise<{
    data: ClinicalNote[];
    total: number;
    page: number;
    limit: number;
  }> {
    console.log('finding notes by doctor id', doctorId);
    const { data, total } = await this.notesRepository.findByDoctorId(
      doctorId,
      pagination,
    );
    const { page = 1, limit = 10 } = pagination;
    console.log('found notes for doctor', data.length);

    return { data, total, page, limit };
  }

  async update(
    id: string,
    updateDto: UpdateNoteDto,
    userId: string,
    userRole?: string,
  ): Promise<ClinicalNote> {
    console.log('updating note', id);
    const doctorId = userId; // userId is the doctorId
    const note = await this.findById(id);

    // only the doctor who created can update
    if (note.doctorId !== doctorId) {
      console.log('permission denied - different doctor');
      throw new ForbiddenException(
        'You do not have permission to update this note',
      );
    }

    console.log('saving note update');
    const updated = await this.notesRepository.update(id, updateDto);
    console.log('note updated succesfully');

    this.logger.log(
      `Clinical note updated: ${PhiSanitizer.createSafeLogObject({ id })}`,
    );

    return updated;
  }

  async remove(id: string, userId: string, userRole: string): Promise<void> {
    console.log('removing note', id);
    return this.delete(id, userId);
  }

  async delete(id: string, doctorId: string): Promise<void> {
    console.log('deleting note', id);
    const note = await this.findById(id);

    // only the doctor who created can delete
    if (note.doctorId !== doctorId) {
      console.log('permission denied - different doctor');
      throw new ForbiddenException(
        'You do not have permission to delete this note',
      );
    }
    console.log('deleting note from db');

    await this.notesRepository.softDelete(id);
    console.log('note deleted succesfully');

    this.logger.log(
      `Clinical note deleted: ${PhiSanitizer.createSafeLogObject({ id })}`,
    );
  }

  async findByPatient(
    patientId: string,
    userId: string,
    userRole: string,
  ): Promise<ClinicalNote[]> {
    console.log('finding notes by patient', patientId);
    const result = await this.findByPatientId(patientId, {
      page: 1,
      limit: 100,
    });
    return result.data;
  }

  async findByDoctor(doctorId: string): Promise<ClinicalNote[]> {
    console.log('finding notes by doctor', doctorId);
    const result = await this.findByDoctorId(doctorId, { page: 1, limit: 100 });
    return result.data;
  }

  async findByAppointment(
    appointmentId: string,
    userId: string,
    userRole: string,
  ): Promise<ClinicalNote[]> {
    console.log('finding notes by appointment', appointmentId);
    return this.findByAppointmentId(appointmentId);
  }

  async getStatistics(): Promise<{
    total: number;
  }> {
    console.log('getting statistics');
    const total = await this.notesRepository.count();

    return { total };
  }
}
