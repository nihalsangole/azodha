import { Inject, Injectable } from '@nestjs/common';
import { ClientProxy } from '@nestjs/microservices';
import { CreateAppointmentDto, UpdateAppointmentDto, PaginationDto } from '@app/shared';
import { firstValueFrom } from 'rxjs';

@Injectable()
export class AppointmentsService {
  constructor(
    @Inject('APPOINTMENT_SERVICE') private readonly appointmentClient: ClientProxy,
  ) {}

  async create(dto: CreateAppointmentDto, userId: string) {
    console.log('creating appointment', dto);
    console.log('user id', userId);
    const result = await firstValueFrom(
      this.appointmentClient.send('appointment.create', { dto, userId }),
    );
    console.log('appointment created succesfully');
    return result;
  }

  async findAll(paginationDto: PaginationDto) {
    console.log('finding all appointments', paginationDto);
    return firstValueFrom(
      this.appointmentClient.send('appointment.findAll', paginationDto),
    );
  }

  async findOne(id: string) {
    console.log('finding appointment by id', id);
    return firstValueFrom(this.appointmentClient.send('appointment.findOne', id));
  }

  async findUpcomingByPatient(patientId: string) {
    return firstValueFrom(
      this.appointmentClient.send('appointment.findUpcomingByPatient', patientId),
    );
  }

  async findUpcomingByDoctor(doctorId: string) {
    return firstValueFrom(
      this.appointmentClient.send('appointment.findUpcomingByDoctor', doctorId),
    );
  }

  async update(id: string, dto: UpdateAppointmentDto, userId: string) {
    return firstValueFrom(
      this.appointmentClient.send('appointment.update', { id, dto, userId }),
    );
  }

  async cancel(id: string, reason: string, userId: string) {
    return firstValueFrom(
      this.appointmentClient.send('appointment.cancel', { id, reason, userId }),
    );
  }

  async confirm(id: string, userId: string) {
    return firstValueFrom(
      this.appointmentClient.send('appointment.confirm', { id, userId }),
    );
  }

  async complete(id: string, userId: string) {
    return firstValueFrom(
      this.appointmentClient.send('appointment.complete', { id, userId }),
    );
  }
}
