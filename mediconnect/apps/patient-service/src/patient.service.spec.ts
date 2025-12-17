import { Test, TestingModule } from '@nestjs/testing';
import { PatientService } from './patient.service';
import { PatientRepository } from './patient.repository';
import { NotFoundException, ConflictException } from '@nestjs/common';
import { CreatePatientDto } from '@app/shared';

describe('PatientService', () => {
  let service: PatientService;
  let repository: PatientRepository;

  const mockPatientRepository = {
    create: jest.fn(),
    findById: jest.fn(),
    findByUserId: jest.fn(),
    findByEmail: jest.fn(),
    findAll: jest.fn(),
    update: jest.fn(),
    softDelete: jest.fn(),
    count: jest.fn(),
  };

  const mockPatient = {
    id: '123e4567-e89b-12d3-a456-426614174000',
    userId: '123e4567-e89b-12d3-a456-426614174001',
    firstName: 'John',
    lastName: 'Doe',
    email: 'john.doe@example.com',
    phone: '+1234567890',
    dateOfBirth: new Date('1990-01-01'),
    gender: 'male',
    address: '123 Main St',
    isActive: true,
    createdAt: new Date(),
    updatedAt: new Date(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        PatientService,
        {
          provide: PatientRepository,
          useValue: mockPatientRepository,
        },
      ],
    }).compile();

    service = module.get<PatientService>(PatientService);
    repository = module.get<PatientRepository>(PatientRepository);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  describe('create', () => {
    const createDto: CreatePatientDto = {
      firstName: 'John',
      lastName: 'Doe',
      email: 'john.doe@example.com',
      phone: '+1234567890',
      dateOfBirth: '1990-01-01',
      gender: 'male',
      address: '123 Main St',
    };

    it('should create a patient successfully', async () => {
      mockPatientRepository.findByEmail.mockResolvedValue(null);
      mockPatientRepository.findByUserId.mockResolvedValue(null);
      mockPatientRepository.create.mockResolvedValue(mockPatient);

      const result = await service.create(createDto, mockPatient.userId);

      expect(result).toEqual(mockPatient);
      expect(mockPatientRepository.create).toHaveBeenCalledWith({
        ...createDto,
        userId: mockPatient.userId,
      });
    });

    it('should throw ConflictException if email already exists', async () => {
      mockPatientRepository.findByEmail.mockResolvedValue(mockPatient);

      await expect(
        service.create(createDto, mockPatient.userId),
      ).rejects.toThrow(ConflictException);
    });

    it('should throw ConflictException if user already has a patient profile', async () => {
      mockPatientRepository.findByEmail.mockResolvedValue(null);
      mockPatientRepository.findByUserId.mockResolvedValue(mockPatient);

      await expect(
        service.create(createDto, mockPatient.userId),
      ).rejects.toThrow(ConflictException);
    });
  });

  describe('findById', () => {
    it('should return a patient if found', async () => {
      mockPatientRepository.findById.mockResolvedValue(mockPatient);

      const result = await service.findById(mockPatient.id);

      expect(result).toEqual(mockPatient);
      expect(mockPatientRepository.findById).toHaveBeenCalledWith(
        mockPatient.id,
      );
    });

    it('should throw NotFoundException if patient not found', async () => {
      mockPatientRepository.findById.mockResolvedValue(null);

      await expect(service.findById('non-existent-id')).rejects.toThrow(
        NotFoundException,
      );
    });
  });

  describe('findByUserId', () => {
    it('should return a patient if found', async () => {
      mockPatientRepository.findByUserId.mockResolvedValue(mockPatient);

      const result = await service.findByUserId(mockPatient.userId);

      expect(result).toEqual(mockPatient);
    });

    it('should throw NotFoundException if patient not found', async () => {
      mockPatientRepository.findByUserId.mockResolvedValue(null);

      await expect(service.findByUserId('non-existent-id')).rejects.toThrow(
        NotFoundException,
      );
    });
  });

  describe('findAll', () => {
    it('should return paginated patients', async () => {
      const paginationDto = { page: 1, limit: 10 };
      mockPatientRepository.findAll.mockResolvedValue({
        data: [mockPatient],
        total: 1,
      });

      const result = await service.findAll(paginationDto);

      expect(result).toEqual({
        data: [mockPatient],
        total: 1,
        page: 1,
        limit: 10,
      });
    });
  });

  describe('update', () => {
    it('should update a patient successfully', async () => {
      const updateDto = { firstName: 'Jane' };
      const updatedPatient = { ...mockPatient, ...updateDto };

      mockPatientRepository.findById.mockResolvedValue(mockPatient);
      mockPatientRepository.update.mockResolvedValue(updatedPatient);

      const result = await service.update(mockPatient.id, updateDto);

      expect(result).toEqual(updatedPatient);
    });

    it('should throw ConflictException if email already exists', async () => {
      const updateDto = { email: 'existing@example.com' };
      const existingPatient = { ...mockPatient, id: 'different-id' };

      mockPatientRepository.findById.mockResolvedValue(mockPatient);
      mockPatientRepository.findByEmail.mockResolvedValue(existingPatient);

      await expect(
        service.update(mockPatient.id, updateDto),
      ).rejects.toThrow(ConflictException);
    });
  });

  describe('delete', () => {
    it('should delete a patient successfully', async () => {
      mockPatientRepository.findById.mockResolvedValue(mockPatient);
      mockPatientRepository.softDelete.mockResolvedValue(undefined);

      await service.delete(mockPatient.id);

      expect(mockPatientRepository.softDelete).toHaveBeenCalledWith(
        mockPatient.id,
      );
    });
  });

  describe('getStatistics', () => {
    it('should return patient statistics', async () => {
      mockPatientRepository.count.mockResolvedValue(100);

      const result = await service.getStatistics();

      expect(result).toEqual({
        total: 100,
        active: 100,
      });
    });
  });
});

