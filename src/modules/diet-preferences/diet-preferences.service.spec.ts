import {
  BadRequestException,
  ForbiddenException,
  NotFoundException,
} from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { User } from '../users/entities/user.entity';
import { AccountStatus } from '../users/enums/account-status.enum';
import { DietPreferencesService } from './diet-preferences.service';
import { UserDietPreference } from './entities/user-diet-preference.entity';
import { DietType } from './enums/diet-type.enum';

describe('DietPreferencesService', () => {
  let service: DietPreferencesService;
  let prefRepo: {
    findAndCount: jest.Mock;
    findOne: jest.Mock;
    create: jest.Mock;
    save: jest.Mock;
  };
  let userRepo: { findOne: jest.Mock };

  beforeEach(async () => {
    prefRepo = {
      findAndCount: jest.fn(),
      findOne: jest.fn(),
      create: jest.fn((data) => ({ id: 'dp-1', ...data })),
      save: jest.fn(async (entity) => entity),
    };
    userRepo = {
      findOne: jest.fn(async () => ({
        id: 'user-1',
        status: AccountStatus.ACTIVE,
      })),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        DietPreferencesService,
        { provide: getRepositoryToken(UserDietPreference), useValue: prefRepo },
        { provide: getRepositoryToken(User), useValue: userRepo },
      ],
    }).compile();

    service = module.get<DietPreferencesService>(DietPreferencesService);
  });

  it('throws ForbiddenException when user is not active', async () => {
    userRepo.findOne.mockResolvedValue(null);

    await expect(service.myDietPreferences('user-1', 20, 0)).rejects.toThrow(
      ForbiddenException,
    );
  });

  it('creates a new diet preference when none exists', async () => {
    prefRepo.findOne.mockResolvedValue(null);

    const res = await service.setDietPreference('user-1', {
      dietType: DietType.VEGETARIAN,
      notes: 'Pure veg',
    });

    expect(res.dietType).toBe(DietType.VEGETARIAN);
    expect(res.isActive).toBe(true);
  });

  it('throws BadRequestException when updating an inactive preference', async () => {
    prefRepo.findOne.mockResolvedValue({
      id: 'dp-1',
      userId: 'user-1',
      isActive: false,
    });

    await expect(
      service.setDietPreference('user-1', {
        id: 'dp-1',
        dietType: DietType.VEGAN,
      }),
    ).rejects.toThrow(BadRequestException);
  });

  it('deactivates an active diet preference', async () => {
    prefRepo.findOne.mockResolvedValue({
      id: 'dp-1',
      userId: 'user-1',
      isActive: true,
    });

    const res = await service.deactivateDietPreference('user-1', 'dp-1');
    expect(res.isActive).toBe(false);
  });

  it('throws NotFoundException when preference does not exist', async () => {
    prefRepo.findOne.mockResolvedValue(null);

    await expect(
      service.deactivateDietPreference('user-1', 'missing'),
    ).rejects.toThrow(NotFoundException);
  });
});
