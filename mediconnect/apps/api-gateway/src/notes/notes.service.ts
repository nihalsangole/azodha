import { Inject, Injectable } from '@nestjs/common';
import { ClientProxy } from '@nestjs/microservices';
import { CreateNoteDto, UpdateNoteDto, PaginationDto } from '@app/shared';
import { firstValueFrom } from 'rxjs';

@Injectable()
export class NotesService {
  constructor(
    @Inject('NOTES_SERVICE') private readonly notesClient: ClientProxy,
  ) {}

  async create(dto: CreateNoteDto, userId: string, userRole: string) {
    console.log('creating note', dto);
    console.log('user id and role', userId, userRole);
    const result = await firstValueFrom(
      this.notesClient.send('note.create', { dto, userId, userRole }),
    );
    console.log('note created succesfully');
    return result;
  }

  async findAll(paginationDto: PaginationDto) {
    console.log('finding all notes', paginationDto);
    return firstValueFrom(
      this.notesClient.send('note.findAll', paginationDto),
    );
  }

  async findOne(id: string, userId: string, userRole: string) {
    console.log('finding note by id', id);
    return firstValueFrom(
      this.notesClient.send('note.findOne', { id, userId, userRole }),
    );
  }

  async findByPatient(patientId: string, userId: string, userRole: string) {
    return firstValueFrom(
      this.notesClient.send('note.findByPatient', { patientId, userId, userRole }),
    );
  }

  async findByDoctor(doctorId: string) {
    return firstValueFrom(
      this.notesClient.send('note.findByDoctor', doctorId),
    );
  }

  async findByAppointment(appointmentId: string, userId: string, userRole: string) {
    return firstValueFrom(
      this.notesClient.send('note.findByAppointment', { appointmentId, userId, userRole }),
    );
  }

  async update(id: string, dto: UpdateNoteDto, userId: string, userRole: string) {
    return firstValueFrom(
      this.notesClient.send('note.update', { id, dto, userId, userRole }),
    );
  }

  async remove(id: string, userId: string, userRole: string) {
    return firstValueFrom(
      this.notesClient.send('note.remove', { id, userId, userRole }),
    );
  }
}

