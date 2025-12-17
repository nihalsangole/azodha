import { Inject, Injectable } from '@nestjs/common';
import { ClientProxy } from '@nestjs/microservices';
import { CreateDoctorDto, UpdateDoctorDto, PaginationDto } from '@app/shared';
import { firstValueFrom } from 'rxjs';

@Injectable()
export class DoctorsService {
  constructor(
    @Inject('DOCTOR_SERVICE') private readonly doctorClient: ClientProxy,
  ) {}

  async create(dto: CreateDoctorDto, userId: string) {
    console.log('creating doctor', dto);
    console.log('user id', userId);
    const result = await firstValueFrom(
      this.doctorClient.send('doctor.create', { dto, userId }),
    );
    console.log('doctor created', result);
    return result;
  }

  async findAll(paginationDto: PaginationDto) {
    console.log('finding all doctors', paginationDto);
    return firstValueFrom(
      this.doctorClient.send('doctor.findAll', paginationDto),
    );
  }

  async findOne(id: string) {
    console.log('finding doctor by id', id);
    return firstValueFrom(this.doctorClient.send('doctor.findOne', id));
  }

  async findByUserId(userId: string) {
    return firstValueFrom(
      this.doctorClient.send('doctor.findByUserId', userId),
    );
  }

  async findAvailable() {
    return firstValueFrom(this.doctorClient.send('doctor.findAvailable', {}));
  }

  async update(id: string, dto: UpdateDoctorDto, userId: string) {
    return firstValueFrom(
      this.doctorClient.send('doctor.update', { id, dto, userId }),
    );
  }

  async remove(id: string, userId: string) {
    return firstValueFrom(
      this.doctorClient.send('doctor.remove', { id, userId }),
    );
  }

  async search(query: string) {
    return firstValueFrom(this.doctorClient.send('doctor.search', query));
  }
}
