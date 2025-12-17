import { Controller } from '@nestjs/common';
import { MessagePattern, Payload } from '@nestjs/microservices';
import { AppointmentService } from './appointment.service';
import { CreateAppointmentDto, UpdateAppointmentDto, PaginationDto } from '@app/shared';

@Controller()
export class AppointmentController {
  constructor(private readonly appointmentService: AppointmentService) {}

  // convention: domain.operation
  @MessagePattern('appointment.create')
  async create(@Payload() data: { dto: CreateAppointmentDto; userId: string }) {
    console.log('appointment.create message recieved', data);
    const result = await this.appointmentService.create(data.dto);
    console.log('appointment created', result.id);
    return result;
  }

  @MessagePattern('appointment.findAll')
  async findAll(@Payload() paginationDto: PaginationDto) {
    console.log('find all appointments', paginationDto);
    return this.appointmentService.findAll(paginationDto);
  }

  @MessagePattern('appointment.findOne')
  async findOne(@Payload() id: string) {
    console.log('find appointment by id', id);
    return this.appointmentService.findOne(id);
  }

  @MessagePattern('appointment.findUpcomingByPatient')
  async findUpcomingByPatient(@Payload() patientId: string) {
    console.log('find upcoming by patient', patientId);
    return this.appointmentService.findUpcoming(patientId);
  }

  @MessagePattern('appointment.findUpcomingByDoctor')
  async findUpcomingByDoctor(@Payload() doctorId: string) {
    console.log('find upcoming by doctor', doctorId);
    return this.appointmentService.findUpcomingForDoctor(doctorId);
  }

  @MessagePattern('appointment.update')
  async update(@Payload() data: { id: string; dto: UpdateAppointmentDto; userId: string }) {
    console.log('updating appointment', data.id);
    return this.appointmentService.update(data.id, data.dto);
  }

  @MessagePattern('appointment.cancel')
  async cancel(@Payload() data: { id: string; reason: string; userId: string }) {
    console.log('cancelling appointment', data.id);
    return this.appointmentService.cancel(data.id, data.reason);
  }

  @MessagePattern('appointment.confirm')
  async confirm(@Payload() data: { id: string; userId: string }) {
    console.log('confirming appointment', data.id);
    const appointment = await this.appointmentService.findById(data.id);
    console.log('updating status to confirmed');
    return this.appointmentService.update(data.id, { status: 'confirmed' as any });
  }

  @MessagePattern('appointment.complete')
  async complete(@Payload() data: { id: string; userId: string }) {
    console.log('completing appointment', data.id);
    return this.appointmentService.complete(data.id);
  }
}
