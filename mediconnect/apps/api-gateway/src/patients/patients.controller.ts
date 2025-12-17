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
import { PatientsService } from './patients.service';
import { CreatePatientDto, UpdatePatientDto, PaginationDto } from '@app/shared';
import {
  JwtAuthGuard,
  RolesGuard,
  Roles,
  ActiveUser,
  CorrelationIdInterceptor,
  ResponseTransformInterceptor,
} from '@app/common';
import { UserRole } from '@app/shared';

@ApiTags('Patients')
@Controller('patients')
@UseGuards(JwtAuthGuard, RolesGuard)
@ApiBearerAuth()
@UseInterceptors(CorrelationIdInterceptor, ResponseTransformInterceptor)
export class PatientsController {
  constructor(private readonly patientsService: PatientsService) {}

  @Post()
  @Roles(UserRole.PATIENT, UserRole.ADMIN)
  @ApiOperation({ summary: 'Create patient profile' })
  @ApiResponse({ status: 201, description: 'Patient created successfully' })
  async create(
    @Body() createPatientDto: CreatePatientDto,
    @ActiveUser('id') userId: string,
  ) {
    console.log('create patient endpoint', createPatientDto);
    console.log('user id from token', userId);
    const result = await this.patientsService.create(createPatientDto, userId);
    console.log('patient created succesfully');
    return result;
  }

  @Get()
  @Roles(UserRole.DOCTOR, UserRole.ADMIN)
  @ApiOperation({ summary: 'Get all patients with pagination' })
  @ApiResponse({ status: 200, description: 'Patients retrieved successfully' })
  async findAll(@Query() paginationDto: PaginationDto) {
    console.log('find all patients', paginationDto);
    return this.patientsService.findAll(paginationDto);
  }

  @Get('search')
  @Roles(UserRole.DOCTOR, UserRole.ADMIN)
  @ApiOperation({ summary: 'Search patients by name or email' })
  @ApiResponse({ status: 200, description: 'Search results' })
  async search(@Query('q') query: string) {
    return this.patientsService.search(query);
  }

  @Get('me')
  @Roles(UserRole.PATIENT)
  @ApiOperation({ summary: 'Get current patient profile' })
  @ApiResponse({ status: 200, description: 'Patient profile retrieved' })
  async getMyProfile(@ActiveUser('id') userId: string) {
    return this.patientsService.findByUserId(userId);
  }

  @Get(':id')
  @Roles(UserRole.PATIENT, UserRole.DOCTOR, UserRole.ADMIN)
  @ApiOperation({ summary: 'Get patient by ID' })
  @ApiResponse({ status: 200, description: 'Patient retrieved successfully' })
  @ApiResponse({ status: 404, description: 'Patient not found' })
  async findOne(@Param('id') id: string) {
    return this.patientsService.findOne(id);
  }

  @Patch(':id')
  @Roles(UserRole.PATIENT, UserRole.ADMIN)
  @ApiOperation({ summary: 'Update patient profile' })
  @ApiResponse({ status: 200, description: 'Patient updated successfully' })
  async update(
    @Param('id') id: string,
    @Body() updatePatientDto: UpdatePatientDto,
    @ActiveUser('id') userId: string,
  ) {
    return this.patientsService.update(id, updatePatientDto, userId);
  }

  @Delete(':id')
  @Roles(UserRole.ADMIN)
  @ApiOperation({ summary: 'Delete patient (soft delete)' })
  @ApiResponse({ status: 200, description: 'Patient deleted successfully' })
  async remove(@Param('id') id: string, @ActiveUser('id') userId: string) {
    return this.patientsService.remove(id, userId);
  }
}
