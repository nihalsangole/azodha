import { Inject, Injectable } from '@nestjs/common';
import { ClientProxy } from '@nestjs/microservices';
import { CreatePatientDto, UpdatePatientDto, PaginationDto } from '@app/shared';
import { firstValueFrom } from 'rxjs';

@Injectable()
export class PatientsService {
  constructor(
    @Inject('PATIENT_SERVICE') private readonly patientClient: ClientProxy,
  ) {}

  async create(dto: CreatePatientDto, userId: string) {
    console.log('creating patient', dto);
    console.log('user id', userId);
    const payload = { dto, userId };
    const result = await firstValueFrom(
      this.patientClient.send('patient.create', payload),
    );
    console.log('patient created', result);
    return result;
  }

  async findAll(paginationDto: PaginationDto) {
    console.log('finding all patients', paginationDto);
    return firstValueFrom(
      this.patientClient.send('patient.findAll', paginationDto),
    );
  }

  async findOne(id: string) {
    console.log('finding patient by id', id);
    return firstValueFrom(this.patientClient.send('patient.findOne', id));
  }

  async findByUserId(userId: string) {
    return firstValueFrom(
      this.patientClient.send('patient.findByUserId', userId),
    );
  }

  async update(id: string, dto: UpdatePatientDto, userId: string) {
    return firstValueFrom(
      this.patientClient.send('patient.update', { id, dto, userId }),
    );
  }

  async remove(id: string, userId: string) {
    return firstValueFrom(
      this.patientClient.send('patient.remove', { id, userId }),
    );
  }

  async search(query: string) {
    return firstValueFrom(this.patientClient.send('patient.search', query));
  }
}
