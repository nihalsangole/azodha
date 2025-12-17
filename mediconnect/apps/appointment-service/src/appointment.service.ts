import {
  Injectable,
  NotFoundException,
  ConflictException,
  BadRequestException,
  Logger,
} from '@nestjs/common';
import { AppointmentRepository } from './appointment.repository';
import { Appointment } from './entities/appointment.entity';
import {
  CreateAppointmentDto,
  UpdateAppointmentDto,
  PaginationDto,
  AppointmentStatus,
} from '@app/shared';
import { PhiSanitizer } from '@app/common';
import { InsuranceService } from './services/insurance.service';

@Injectable()
export class AppointmentService {
  private readonly logger = new Logger(AppointmentService.name);

  constructor(
    private readonly appointmentRepository: AppointmentRepository,
    private readonly insuranceService: InsuranceService,
  ) {}

  async create(createDto: CreateAppointmentDto): Promise<Appointment> {
    console.log('creating appointment', createDto);
    const appointmentDate = new Date(createDto.appointmentDate);
    console.log('appointment date', appointmentDate);

    // validate date
    if (appointmentDate < new Date()) {
      console.log('invalid date - past date');
      throw new BadRequestException('Appointment date must be in the future');
    }

    // check for conflicts
    console.log('checking for conflicts');
    const hasConflict = await this.appointmentRepository.checkConflict(
      createDto.doctorId,
      appointmentDate,
      30, // default duration
    );

    if (hasConflict) {
      console.log('conflict found');
      throw new ConflictException(
        'Doctor is not available at this time. Please choose another slot.',
      );
    }
    console.log('no conflicts found');

    // check insurance eligibility (circuit breaker)
    try {
      console.log('checking insurance eligibility');
      await this.insuranceService.checkEligibility(createDto.patientId);
    } catch (error) {
      this.logger.warn(
        `Insurance check failed: ${PhiSanitizer.sanitizeString(error.message)}`,
      );
      // Continue with appointment creation even if insurance check fails
    }

    console.log('saving appointment to db');
    const appointment = await this.appointmentRepository.create(createDto);
    console.log('appointment saved', appointment.id);

    this.logger.log(
      `Appointment created: ${PhiSanitizer.createSafeLogObject({ id: appointment.id })}`,
    );

    return appointment;
  }

  async findById(id: string): Promise<Appointment> {
    console.log('finding appointment', id);
    const appointment = await this.appointmentRepository.findById(id);

    if (!appointment) {
      console.log('appointment not found', id);
      throw new NotFoundException('Appointment not found');
    }
    console.log('appointment found');

    return appointment;
  }

  async findByPatientId(
    patientId: string,
    pagination: PaginationDto,
  ): Promise<{ data: Appointment[]; total: number; page: number; limit: number }> {
    const { data, total } = await this.appointmentRepository.findByPatientId(
      patientId,
      pagination,
    );
    const { page = 1, limit = 10 } = pagination;

    return { data, total, page, limit };
  }

  async findByDoctorId(
    doctorId: string,
    pagination: PaginationDto,
  ): Promise<{ data: Appointment[]; total: number; page: number; limit: number }> {
    const { data, total } = await this.appointmentRepository.findByDoctorId(
      doctorId,
      pagination,
    );
    const { page = 1, limit = 10 } = pagination;

    return { data, total, page, limit };
  }

  async findUpcoming(patientId: string): Promise<Appointment[]> {
    console.log('finding upcoming appointments for patient', patientId);
    return this.appointmentRepository.findUpcoming(patientId);
  }

  async findUpcomingForDoctor(doctorId: string): Promise<Appointment[]> {
    console.log('finding upcoming appointments for doctor', doctorId);
    return this.appointmentRepository.findUpcomingForDoctor(doctorId);
  }

  async update(id: string, updateDto: UpdateAppointmentDto): Promise<Appointment> {
    console.log('updating appointment', id);
    const appointment = await this.findById(id);

    // check conflicts if rescheduling
    if (updateDto.appointmentDate) {
      console.log('checking date conflict');
      const newDate = new Date(updateDto.appointmentDate);

      if (newDate < new Date()) {
        console.log('invalid date - past date');
        throw new BadRequestException('Appointment date must be in the future');
      }

      const hasConflict = await this.appointmentRepository.checkConflict(
        appointment.doctorId,
        newDate,
        30,
      );
      console.log('conflict check result', hasConflict);

      if (hasConflict) {
        throw new ConflictException('Time slot is not available');
      }
    }

    console.log('saving appointment update');
    const updated = await this.appointmentRepository.update(id, updateDto);
    console.log('appointment updated succesfully');

    this.logger.log(
      `Appointment updated: ${PhiSanitizer.createSafeLogObject({ id })}`,
    );

    return updated;
  }

  async cancel(id: string, reason?: string): Promise<Appointment> {
    console.log('cancelling appointment', id);
    const appointment = await this.findById(id);

    if (appointment.status === AppointmentStatus.COMPLETED) {
      console.log('cannot cancel completed appointment');
      throw new BadRequestException('Cannot cancel completed appointment');
    }

    if (appointment.status === AppointmentStatus.CANCELLED) {
      console.log('appointment already cancelled');
      throw new BadRequestException('Appointment is already cancelled');
    }

    console.log('updating appointment status to cancelled');
    const updated = await this.appointmentRepository.update(id, {
      status: AppointmentStatus.CANCELLED,
      cancellationReason: reason,
    });
    console.log('appointment cancelled');

    this.logger.log(
      `Appointment cancelled: ${PhiSanitizer.createSafeLogObject({ id })}`,
    );

    return updated;
  }

  async complete(id: string): Promise<Appointment> {
    console.log('completing appointment', id);
    const appointment = await this.findById(id);

    if (appointment.status !== AppointmentStatus.IN_PROGRESS) {
      console.log('invalid status for completion', appointment.status);
      throw new BadRequestException('Can only complete in-progress appointments');
    }

    console.log('updating status to completed');
    const updated = await this.appointmentRepository.updateStatus(
      id,
      AppointmentStatus.COMPLETED,
    );
    console.log('appointment completed succesfully');

    this.logger.log(
      `Appointment completed: ${PhiSanitizer.createSafeLogObject({ id })}`,
    );

    return updated;
  }

  async getStatistics(): Promise<{
    total: number;
    scheduled: number;
    completed: number;
    cancelled: number;
  }> {
    const total = await this.appointmentRepository.count();

    // In a real implementation, you'd query by status
    return {
      total,
      scheduled: 0,
      completed: 0,
      cancelled: 0,
    };
  }
}

