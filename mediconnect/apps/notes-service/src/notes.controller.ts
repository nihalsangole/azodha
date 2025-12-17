import { Controller } from '@nestjs/common';
import { MessagePattern, Payload } from '@nestjs/microservices';
import { NotesService } from './notes.service';
import { CreateNoteDto, UpdateNoteDto, PaginationDto } from '@app/shared';

@Controller()
export class NotesController {
  constructor(private readonly notesService: NotesService) {}

  // convention: domain.operation
  @MessagePattern('note.create')
  async create(
    @Payload() data: { dto: CreateNoteDto; userId: string; userRole: string },
  ) {
    console.log('note.create message recieved', data);
    const result = await this.notesService.create(
      data.dto,
      data.userId,
      data.userRole,
    );
    console.log('note created', result.id);
    return result;
  }

  @MessagePattern('note.findAll')
  async findAll(@Payload() paginationDto: PaginationDto) {
    console.log('find all notes', paginationDto);
    return this.notesService.findAll(paginationDto);
  }

  @MessagePattern('note.findOne')
  async findOne(
    @Payload() data: { id: string; userId: string; userRole: string },
  ) {
    console.log('find note by id', data.id);
    return this.notesService.findOne(data.id, data.userId, data.userRole);
  }

  @MessagePattern('note.findByPatient')
  async findByPatient(
    @Payload() data: { patientId: string; userId: string; userRole: string },
  ) {
    console.log('find notes by patient', data.patientId);
    return this.notesService.findByPatient(
      data.patientId,
      data.userId,
      data.userRole,
    );
  }

  @MessagePattern('note.findByDoctor')
  async findByDoctor(@Payload() doctorId: string) {
    console.log('find notes by doctor', doctorId);
    return this.notesService.findByDoctor(doctorId);
  }

  @MessagePattern('note.findByAppointment')
  async findByAppointment(
    @Payload()
    data: {
      appointmentId: string;
      userId: string;
      userRole: string;
    },
  ) {
    console.log('find notes by appointment', data.appointmentId);
    return this.notesService.findByAppointment(
      data.appointmentId,
      data.userId,
      data.userRole,
    );
  }

  @MessagePattern('note.update')
  async update(
    @Payload()
    data: {
      id: string;
      dto: UpdateNoteDto;
      userId: string;
      userRole: string;
    },
  ) {
    console.log('updating note', data.id);
    return this.notesService.update(data.id, data.dto, data.userId);
  }

  @MessagePattern('note.remove')
  async remove(
    @Payload() data: { id: string; userId: string; userRole: string },
  ) {
    console.log('removing note', data.id);
    return this.notesService.remove(data.id, data.userId, data.userRole);
  }
}
