import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  Query,
  UseGuards,
  UseInterceptors,
} from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiBearerAuth,
} from '@nestjs/swagger';
import { DoctorsService } from './doctors.service';
import { CreateDoctorDto, UpdateDoctorDto, PaginationDto } from '@app/shared';
import {
  JwtAuthGuard,
  RolesGuard,
  Roles,
  ActiveUser,
  CorrelationIdInterceptor,
  ResponseTransformInterceptor,
} from '@app/common';
import { UserRole } from '@app/shared';

@ApiTags('Doctors')
@Controller('doctors')
@UseGuards(JwtAuthGuard, RolesGuard)
@ApiBearerAuth()
@UseInterceptors(CorrelationIdInterceptor, ResponseTransformInterceptor)
export class DoctorsController {
  constructor(private readonly doctorsService: DoctorsService) {}

  @Post()
  @Roles(UserRole.DOCTOR, UserRole.ADMIN)
  @ApiOperation({ summary: 'Create doctor profile' })
  @ApiResponse({ status: 201, description: 'Doctor created successfully' })
  async create(
    @Body() createDoctorDto: CreateDoctorDto,
    @ActiveUser('id') userId: string,
  ) {
    console.log('create doctor endpoint', createDoctorDto);
    console.log('user id from token', userId);
    const result = await this.doctorsService.create(createDoctorDto, userId);
    console.log('doctor created succesfully');
    return result;
  }

  @Get()
  @Roles(UserRole.PATIENT, UserRole.DOCTOR, UserRole.ADMIN)
  @ApiOperation({ summary: 'Get all doctors with pagination' })
  @ApiResponse({ status: 200, description: 'Doctors retrieved successfully' })
  async findAll(@Query() paginationDto: PaginationDto) {
    console.log('find all doctors', paginationDto);
    return this.doctorsService.findAll(paginationDto);
  }

  @Get('available')
  @Roles(UserRole.PATIENT, UserRole.DOCTOR, UserRole.ADMIN)
  @ApiOperation({ summary: 'Get available doctors' })
  @ApiResponse({ status: 200, description: 'Available doctors retrieved' })
  async findAvailable() {
    console.log('finding available doctors');
    return this.doctorsService.findAvailable();
  }

  @Get('search')
  @Roles(UserRole.PATIENT, UserRole.DOCTOR, UserRole.ADMIN)
  @ApiOperation({ summary: 'Search doctors by name or specialization' })
  @ApiResponse({ status: 200, description: 'Search results' })
  async search(@Query('q') query: string) {
    return this.doctorsService.search(query);
  }

  @Get('me')
  @Roles(UserRole.DOCTOR)
  @ApiOperation({ summary: 'Get current doctor profile' })
  @ApiResponse({ status: 200, description: 'Doctor profile retrieved' })
  async getMyProfile(@ActiveUser('id') userId: string) {
    return this.doctorsService.findByUserId(userId);
  }

  @Get(':id')
  @Roles(UserRole.PATIENT, UserRole.DOCTOR, UserRole.ADMIN)
  @ApiOperation({ summary: 'Get doctor by ID' })
  @ApiResponse({ status: 200, description: 'Doctor retrieved successfully' })
  @ApiResponse({ status: 404, description: 'Doctor not found' })
  async findOne(@Param('id') id: string) {
    return this.doctorsService.findOne(id);
  }

  @Patch(':id')
  @Roles(UserRole.DOCTOR, UserRole.ADMIN)
  @ApiOperation({ summary: 'Update doctor profile' })
  @ApiResponse({ status: 200, description: 'Doctor updated successfully' })
  async update(
    @Param('id') id: string,
    @Body() updateDoctorDto: UpdateDoctorDto,
    @ActiveUser('id') userId: string,
  ) {
    return this.doctorsService.update(id, updateDoctorDto, userId);
  }

  @Delete(':id')
  @Roles(UserRole.ADMIN)
  @ApiOperation({ summary: 'Delete doctor (soft delete)' })
  @ApiResponse({ status: 200, description: 'Doctor deleted successfully' })
  async remove(@Param('id') id: string, @ActiveUser('id') userId: string) {
    return this.doctorsService.remove(id, userId);
  }
}
