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
import { NotesService } from './notes.service';
import { CreateNoteDto, UpdateNoteDto, PaginationDto } from '@app/shared';
import {
  JwtAuthGuard,
  RolesGuard,
  Roles,
  ActiveUser,
  CorrelationIdInterceptor,
  ResponseTransformInterceptor,
} from '@app/common';
import { UserRole } from '@app/shared';

@ApiTags('Clinical Notes')
@Controller('notes')
@UseGuards(JwtAuthGuard, RolesGuard)
@ApiBearerAuth()
@UseInterceptors(CorrelationIdInterceptor, ResponseTransformInterceptor)
export class NotesController {
  constructor(private readonly notesService: NotesService) {}

  @Post()
  @Roles(UserRole.DOCTOR, UserRole.ADMIN)
  @ApiOperation({ summary: 'Create clinical note (PHI-protected)' })
  @ApiResponse({ status: 201, description: 'Note created successfully' })
  async create(
    @Body() createNoteDto: CreateNoteDto,
    @ActiveUser('id') userId: string,
    @ActiveUser('role') userRole: string,
  ) {
    console.log('create note endpoint', createNoteDto);
    console.log('user id and role', userId, userRole);
    const result = await this.notesService.create(createNoteDto, userId, userRole);
    console.log('note created succesfully');
    return result;
  }

  @Get()
  @Roles(UserRole.DOCTOR, UserRole.ADMIN)
  @ApiOperation({ summary: 'Get all notes with pagination' })
  @ApiResponse({ status: 200, description: 'Notes retrieved successfully' })
  async findAll(@Query() paginationDto: PaginationDto) {
    console.log('find all notes', paginationDto);
    return this.notesService.findAll(paginationDto);
  }

  @Get('patient/:patientId')
  @Roles(UserRole.PATIENT, UserRole.DOCTOR, UserRole.ADMIN)
  @ApiOperation({ summary: 'Get notes for a patient' })
  @ApiResponse({ status: 200, description: 'Patient notes retrieved' })
  async findByPatient(
    @Param('patientId') patientId: string,
    @ActiveUser('id') userId: string,
    @ActiveUser('role') userRole: string,
  ) {
    return this.notesService.findByPatient(patientId, userId, userRole);
  }

  @Get('doctor/:doctorId')
  @Roles(UserRole.DOCTOR, UserRole.ADMIN)
  @ApiOperation({ summary: 'Get notes by doctor' })
  @ApiResponse({ status: 200, description: 'Doctor notes retrieved' })
  async findByDoctor(@Param('doctorId') doctorId: string) {
    return this.notesService.findByDoctor(doctorId);
  }

  @Get('appointment/:appointmentId')
  @Roles(UserRole.PATIENT, UserRole.DOCTOR, UserRole.ADMIN)
  @ApiOperation({ summary: 'Get notes for an appointment' })
  @ApiResponse({ status: 200, description: 'Appointment notes retrieved' })
  async findByAppointment(
    @Param('appointmentId') appointmentId: string,
    @ActiveUser('id') userId: string,
    @ActiveUser('role') userRole: string,
  ) {
    return this.notesService.findByAppointment(appointmentId, userId, userRole);
  }

  @Get(':id')
  @Roles(UserRole.PATIENT, UserRole.DOCTOR, UserRole.ADMIN)
  @ApiOperation({ summary: 'Get note by ID' })
  @ApiResponse({ status: 200, description: 'Note retrieved successfully' })
  @ApiResponse({ status: 404, description: 'Note not found' })
  async findOne(
    @Param('id') id: string,
    @ActiveUser('id') userId: string,
    @ActiveUser('role') userRole: string,
  ) {
    return this.notesService.findOne(id, userId, userRole);
  }

  @Patch(':id')
  @Roles(UserRole.DOCTOR, UserRole.ADMIN)
  @ApiOperation({ summary: 'Update clinical note' })
  @ApiResponse({ status: 200, description: 'Note updated successfully' })
  async update(
    @Param('id') id: string,
    @Body() updateNoteDto: UpdateNoteDto,
    @ActiveUser('id') userId: string,
    @ActiveUser('role') userRole: string,
  ) {
    return this.notesService.update(id, updateNoteDto, userId, userRole);
  }

  @Delete(':id')
  @Roles(UserRole.DOCTOR, UserRole.ADMIN)
  @ApiOperation({ summary: 'Delete clinical note (soft delete)' })
  @ApiResponse({ status: 200, description: 'Note deleted successfully' })
  async remove(
    @Param('id') id: string,
    @ActiveUser('id') userId: string,
    @ActiveUser('role') userRole: string,
  ) {
    return this.notesService.remove(id, userId, userRole);
  }
}

