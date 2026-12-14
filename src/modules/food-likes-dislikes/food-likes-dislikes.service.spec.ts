import { ForbiddenException, NotFoundException } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { Food } from '../foods/entities/food.entity';
import { User } from '../users/entities/user.entity';
import { AccountStatus } from '../users/enums/account-status.enum';
import { UserFoodLikeDislike } from './entities/user-food-like-dislike.entity';
import { FoodPreferenceType } from './enums/food-preference-type.enum';
import { FoodLikesDislikesService } from './food-likes-dislikes.service';

describe('FoodLikesDislikesService', () => {
  let service: FoodLikesDislikesService;
  let prefRepo: {
    findAndCount: jest.Mock;
    findOne: jest.Mock;
    create: jest.Mock;
    save: jest.Mock;
    delete: jest.Mock;
  };
  let userRepo: { findOne: jest.Mock };
  let foodRepo: { findOne: jest.Mock };

  beforeEach(async () => {
    prefRepo = {
      findAndCount: jest.fn(),
      findOne: jest.fn(),
      create: jest.fn((data) => ({ id: 'fld-1', ...data })),
      save: jest.fn(async (entity) => entity),
      delete: jest.fn(async () => ({ affected: 1 })),
    };
    userRepo = {
      findOne: jest.fn(async () => ({
        id: 'user-1',
        status: AccountStatus.ACTIVE,
      })),
    };
    foodRepo = {
      findOne: jest.fn(async () => ({ id: 'food-1', isActive: true })),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        FoodLikesDislikesService,
        { provide: getRepositoryToken(UserFoodLikeDislike), useValue: prefRepo },
        { provide: getRepositoryToken(User), useValue: userRepo },
        { provide: getRepositoryToken(Food), useValue: foodRepo },
      ],
    }).compile();

    service = module.get<FoodLikesDislikesService>(FoodLikesDislikesService);
  });

  it('throws ForbiddenException when user is inactive', async () => {
    userRepo.findOne.mockResolvedValue(null);

    await expect(service.myFoodLikesDislikes('user-1', 20, 0)).rejects.toThrow(
      ForbiddenException,
    );
  });

  it('throws NotFoundException when target food is inactive or missing', async () => {
    foodRepo.findOne.mockResolvedValue(null);

    await expect(
      service.setFoodLikeDislike('user-1', {
        foodId: 'food-missing',
        preferenceType: FoodPreferenceType.LIKE,
      }),
    ).rejects.toThrow(NotFoundException);
  });

  it('sets LIKE preference for an active food', async () => {
    prefRepo.findOne.mockResolvedValue(null);

    const res = await service.setFoodLikeDislike('user-1', {
      foodId: 'food-1',
      preferenceType: FoodPreferenceType.LIKE,
      notes: 'Breakfast staple',
    });

    expect(res.preferenceType).toBe(FoodPreferenceType.LIKE);
    expect(res.foodId).toBe('food-1');
  });
});
