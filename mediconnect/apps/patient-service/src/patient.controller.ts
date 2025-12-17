import { Controller } from '@nestjs/common';
import { MessagePattern, Payload } from '@nestjs/microservices';
import { PatientService } from './patient.service';
import { CreatePatientDto, UpdatePatientDto, PaginationDto } from '@app/shared';

@Controller()
export class PatientController {
  constructor(private readonly patientService: PatientService) {}

  // convention: domain.operation
  @MessagePattern('patient.create')
  async create(@Payload() data: { dto: CreatePatientDto; userId: string }) {
    console.log('patient.create message recieved', data);
    const result = await this.patientService.create(data.dto, data.userId);
    console.log('patient created', result.id);
    return result;
  }

  @MessagePattern('patient.findAll')
  async findAll(@Payload() paginationDto: PaginationDto) {
    console.log('find all patients', paginationDto);
    return this.patientService.findAll(paginationDto);
  }

  @MessagePattern('patient.findOne')
  async findOne(@Payload() id: string) {
    console.log('find patient by id', id);
    return this.patientService.findOne(id);
  }

  @MessagePattern('patient.findByUserId')
  async findByUserId(@Payload() userId: string) {
    console.log('find patient by user id', userId);
    return this.patientService.findByUserId(userId);
  }

  @MessagePattern('patient.update')
  async update(@Payload() data: { id: string; dto: UpdatePatientDto; userId: string }) {
    console.log('updating patient', data.id);
    return this.patientService.update(data.id, data.dto);
  }

  @MessagePattern('patient.remove')
  async remove(@Payload() data: { id: string; userId: string }) {
    console.log('removing patient', data.id);
    return this.patientService.remove(data.id, data.userId);
  }

  @MessagePattern('patient.search')
  async search(@Payload() query: string) {
    console.log('searching patients', query);
    return this.patientService.search(query);
  }
}
