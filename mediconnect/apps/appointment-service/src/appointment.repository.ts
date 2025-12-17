import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, Between, LessThan, MoreThan } from 'typeorm';
import { Appointment } from './entities/appointment.entity';
import { CreateAppointmentDto, UpdateAppointmentDto, PaginationDto, AppointmentStatus } from '@app/shared';

@Injectable()
export class AppointmentRepository {
  constructor(
    @InjectRepository(Appointment)
    private readonly repository: Repository<Appointment>,
  ) {}

  async create(createDto: CreateAppointmentDto): Promise<Appointment> {
    const appointment = this.repository.create(createDto);
    return this.repository.save(appointment);
  }

  async findById(id: string): Promise<Appointment | null> {
    return this.repository.findOne({ where: { id } });
  }

  async findByPatientId(
    patientId: string,
    pagination: PaginationDto,
  ): Promise<{ data: Appointment[]; total: number }> {
    const { page = 1, limit = 10 } = pagination;
    const [data, total] = await this.repository.findAndCount({
      where: { patientId },
      take: limit,
      skip: (page - 1) * limit,
      order: { appointmentDate: 'DESC' },
    });

    return { data, total };
  }

  async findByDoctorId(
    doctorId: string,
    pagination: PaginationDto,
  ): Promise<{ data: Appointment[]; total: number }> {
    const { page = 1, limit = 10 } = pagination;
    const [data, total] = await this.repository.findAndCount({
      where: { doctorId },
      take: limit,
      skip: (page - 1) * limit,
      order: { appointmentDate: 'DESC' },
    });

    return { data, total };
  }

  async findUpcoming(
    patientId: string,
  ): Promise<Appointment[]> {
    return this.repository.find({
      where: {
        patientId,
        appointmentDate: MoreThan(new Date()),
        status: AppointmentStatus.SCHEDULED,
      },
      order: { appointmentDate: 'ASC' },
      take: 10,
    });
  }

  async findUpcomingForDoctor(
    doctorId: string,
  ): Promise<Appointment[]> {
    return this.repository.find({
      where: {
        doctorId,
        appointmentDate: MoreThan(new Date()),
        status: AppointmentStatus.SCHEDULED,
      },
      order: { appointmentDate: 'ASC' },
      take: 10,
    });
  }

  async checkConflict(
    doctorId: string,
    appointmentDate: Date,
    durationMinutes = 30,
  ): Promise<boolean> {
    const endTime = new Date(appointmentDate.getTime() + durationMinutes * 60000);

    const conflicts = await this.repository.count({
      where: {
        doctorId,
        appointmentDate: Between(
          new Date(appointmentDate.getTime() - durationMinutes * 60000),
          endTime,
        ),
        status: AppointmentStatus.SCHEDULED,
      },
    });

    return conflicts > 0;
  }

  async update(id: string, updateDto: UpdateAppointmentDto): Promise<Appointment> {
    await this.repository.update(id, updateDto);
    return this.findById(id);
  }

  async updateStatus(id: string, status: AppointmentStatus): Promise<Appointment> {
    const updateData: any = { status };

    if (status === AppointmentStatus.CONFIRMED) {
      updateData.confirmedAt = new Date();
    } else if (status === AppointmentStatus.COMPLETED) {
      updateData.completedAt = new Date();
    } else if (status === AppointmentStatus.CANCELLED) {
      updateData.cancelledAt = new Date();
    }

    await this.repository.update(id, updateData);
    return this.findById(id);
  }

  async count(): Promise<number> {
    return this.repository.count();
  }
}

