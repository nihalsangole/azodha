import { Controller } from '@nestjs/common';
import { MessagePattern, Payload } from '@nestjs/microservices';
import { DoctorService } from './doctor.service';
import { CreateDoctorDto, UpdateDoctorDto, PaginationDto } from '@app/shared';

@Controller()
export class DoctorController {
  constructor(private readonly doctorService: DoctorService) {}

  // convention: domain.operation
  @MessagePattern('doctor.create')
  async create(@Payload() data: { dto: CreateDoctorDto; userId: string }) {
    console.log('doctor.create message recieved', data);
    const result = await this.doctorService.create(data.dto, data.userId);
    console.log('doctor created', result.id);
    return result;
  }

  @MessagePattern('doctor.findAll')
  async findAll(@Payload() paginationDto: PaginationDto) {
    console.log('find all doctors', paginationDto);
    return this.doctorService.findAll(paginationDto);
  }

  @MessagePattern('doctor.findOne')
  async findOne(@Payload() id: string) {
    console.log('find doctor by id', id);
    return this.doctorService.findOne(id);
  }

  @MessagePattern('doctor.findByUserId')
  async findByUserId(@Payload() userId: string) {
    console.log('find doctor by user id', userId);
    return this.doctorService.findByUserId(userId);
  }

  @MessagePattern('doctor.findAvailable')
  async findAvailable() {
    console.log('finding available doctors');
    return this.doctorService.findAvailable();
  }

  @MessagePattern('doctor.update')
  async update(@Payload() data: { id: string; dto: UpdateDoctorDto; userId: string }) {
    console.log('updating doctor', data.id);
    return this.doctorService.update(data.id, data.dto, data.userId);
  }

  @MessagePattern('doctor.remove')
  async remove(@Payload() data: { id: string; userId: string }) {
    console.log('removing doctor', data.id);
    return this.doctorService.remove(data.id, data.userId);
  }

  @MessagePattern('doctor.search')
  async search(@Payload() query: string) {
    console.log('searching doctors', query);
    return this.doctorService.search(query);
  }
}
