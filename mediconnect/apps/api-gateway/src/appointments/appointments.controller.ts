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
import { AppointmentsService } from './appointments.service';
import { CreateAppointmentDto, UpdateAppointmentDto, PaginationDto } from '@app/shared';
import {
  JwtAuthGuard,
  RolesGuard,
  Roles,
  ActiveUser,
  CorrelationIdInterceptor,
  ResponseTransformInterceptor,
} from '@app/common';
import { UserRole } from '@app/shared';

@ApiTags('Appointments')
@Controller('appointments')
@UseGuards(JwtAuthGuard, RolesGuard)
@ApiBearerAuth()
@UseInterceptors(CorrelationIdInterceptor, ResponseTransformInterceptor)
export class AppointmentsController {
  constructor(private readonly appointmentsService: AppointmentsService) {}

  @Post()
  @Roles(UserRole.PATIENT, UserRole.ADMIN)
  @ApiOperation({ summary: 'Create appointment' })
  @ApiResponse({ status: 201, description: 'Appointment created successfully' })
  async create(
    @Body() createAppointmentDto: CreateAppointmentDto,
    @ActiveUser('id') userId: string,
  ) {
    console.log('create appointment endpoint', createAppointmentDto);
    console.log('user id', userId);
    const result = await this.appointmentsService.create(createAppointmentDto, userId);
    console.log('appointment created succesfully');
    return result;
  }

  @Get()
  @Roles(UserRole.DOCTOR, UserRole.ADMIN)
  @ApiOperation({ summary: 'Get all appointments with pagination' })
  @ApiResponse({ status: 200, description: 'Appointments retrieved successfully' })
  async findAll(@Query() paginationDto: PaginationDto) {
    console.log('find all appointments', paginationDto);
    return this.appointmentsService.findAll(paginationDto);
  }

  @Get('patient/:patientId/upcoming')
  @Roles(UserRole.PATIENT, UserRole.DOCTOR, UserRole.ADMIN)
  @ApiOperation({ summary: 'Get upcoming appointments for patient' })
  @ApiResponse({ status: 200, description: 'Upcoming appointments retrieved' })
  async findUpcomingByPatient(@Param('patientId') patientId: string) {
    return this.appointmentsService.findUpcomingByPatient(patientId);
  }

  @Get('doctor/:doctorId/upcoming')
  @Roles(UserRole.DOCTOR, UserRole.ADMIN)
  @ApiOperation({ summary: 'Get upcoming appointments for doctor' })
  @ApiResponse({ status: 200, description: 'Upcoming appointments retrieved' })
  async findUpcomingByDoctor(@Param('doctorId') doctorId: string) {
    return this.appointmentsService.findUpcomingByDoctor(doctorId);
  }

  @Get(':id')
  @Roles(UserRole.PATIENT, UserRole.DOCTOR, UserRole.ADMIN)
  @ApiOperation({ summary: 'Get appointment by ID' })
  @ApiResponse({ status: 200, description: 'Appointment retrieved successfully' })
  @ApiResponse({ status: 404, description: 'Appointment not found' })
  async findOne(@Param('id') id: string) {
    return this.appointmentsService.findOne(id);
  }

  @Patch(':id')
  @Roles(UserRole.PATIENT, UserRole.DOCTOR, UserRole.ADMIN)
  @ApiOperation({ summary: 'Update appointment' })
  @ApiResponse({ status: 200, description: 'Appointment updated successfully' })
  async update(
    @Param('id') id: string,
    @Body() updateAppointmentDto: UpdateAppointmentDto,
    @ActiveUser('id') userId: string,
  ) {
    return this.appointmentsService.update(id, updateAppointmentDto, userId);
  }

  @Post(':id/cancel')
  @Roles(UserRole.PATIENT, UserRole.DOCTOR, UserRole.ADMIN)
  @ApiOperation({ summary: 'Cancel appointment' })
  @ApiResponse({ status: 200, description: 'Appointment cancelled successfully' })
  async cancel(
    @Param('id') id: string,
    @Body('reason') reason: string,
    @ActiveUser('id') userId: string,
  ) {
    return this.appointmentsService.cancel(id, reason, userId);
  }

  @Post(':id/confirm')
  @Roles(UserRole.DOCTOR, UserRole.ADMIN)
  @ApiOperation({ summary: 'Confirm appointment' })
  @ApiResponse({ status: 200, description: 'Appointment confirmed successfully' })
  async confirm(@Param('id') id: string, @ActiveUser('id') userId: string) {
    return this.appointmentsService.confirm(id, userId);
  }

  @Post(':id/complete')
  @Roles(UserRole.DOCTOR, UserRole.ADMIN)
  @ApiOperation({ summary: 'Mark appointment as completed' })
  @ApiResponse({ status: 200, description: 'Appointment completed successfully' })
  async complete(@Param('id') id: string, @ActiveUser('id') userId: string) {
    return this.appointmentsService.complete(id, userId);
  }
}

