import { ConflictException, NotFoundException } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { User } from '../users/entities/user.entity';
import { AccountStatus } from '../users/enums/account-status.enum';
import { UserFoodPreference } from './entities/user-food-preference.entity';
import { FoodPreferenceCategory } from './enums/food-preference-category.enum';
import { FoodPreferencesService } from './food-preferences.service';

describe('FoodPreferencesService', () => {
  let service: FoodPreferencesService;
  let prefRepo: {
    findAndCount: jest.Mock;
    find: jest.Mock;
    findOne: jest.Mock;
    create: jest.Mock;
    save: jest.Mock;
  };
  let userRepo: { findOne: jest.Mock };

  beforeEach(async () => {
    prefRepo = {
      findAndCount: jest.fn(),
      find: jest.fn(async () => []),
      findOne: jest.fn(),
      create: jest.fn((data) => ({ id: 'fp-1', ...data })),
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
        FoodPreferencesService,
        { provide: getRepositoryToken(UserFoodPreference), useValue: prefRepo },
        { provide: getRepositoryToken(User), useValue: userRepo },
      ],
    }).compile();

    service = module.get<FoodPreferencesService>(FoodPreferencesService);
  });

  it('adds a new food preference with normalized value', async () => {
    const res = await service.addFoodPreference('user-1', {
      category: FoodPreferenceCategory.ALLERGY,
      value: ' Peanuts ',
      severity: 'high',
    });

    expect(res.normalizedValue).toBe('peanuts');
    expect(res.isActive).toBe(true);
  });

  it('throws ConflictException for duplicate active preference in same category', async () => {
    prefRepo.find.mockResolvedValue([
      {
        id: 'fp-existing',
        category: FoodPreferenceCategory.ALLERGY,
        value: 'Peanuts',
        isActive: true,
      },
    ]);

    await expect(
      service.addFoodPreference('user-1', {
        category: FoodPreferenceCategory.ALLERGY,
        value: 'peanuts',
      }),
    ).rejects.toThrow(ConflictException);
  });

  it('throws NotFoundException when removing non-existent preference', async () => {
    prefRepo.findOne.mockResolvedValue(null);

    await expect(
      service.removeFoodPreference('user-1', 'missing'),
    ).rejects.toThrow(NotFoundException);
  });
});
