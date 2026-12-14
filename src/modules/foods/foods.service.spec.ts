import { ForbiddenException, NotFoundException } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { User } from '../users/entities/user.entity';
import { AccountStatus } from '../users/enums/account-status.enum';
import { Food } from './entities/food.entity';
import { FoodsService } from './foods.service';

describe('FoodsService', () => {
  let service: FoodsService;
  let foodRepo: {
    findAndCount: jest.Mock;
    findOne: jest.Mock;
    create: jest.Mock;
    save: jest.Mock;
  };
  let userRepo: { findOne: jest.Mock };

  beforeEach(async () => {
    foodRepo = {
      findAndCount: jest.fn(),
      findOne: jest.fn(),
      create: jest.fn((data) => ({ id: 'food-1', ...data })),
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
        FoodsService,
        { provide: getRepositoryToken(Food), useValue: foodRepo },
        { provide: getRepositoryToken(User), useValue: userRepo },
      ],
    }).compile();

    service = module.get<FoodsService>(FoodsService);
  });

  it('throws ForbiddenException when actor is inactive', async () => {
    userRepo.findOne.mockResolvedValue(null);

    await expect(service.foods('user-1', 20, 0)).rejects.toThrow(
      ForbiddenException,
    );
  });

  it('creates a food item with default nutritionBasisG = 100', async () => {
    const res = await service.createFood('user-1', {
      foodCode: 'oats_rolled',
      name: 'Rolled Oats',
      caloriesKcal: 389,
    });

    expect(res.foodCode).toBe('oats_rolled');
    expect(res.nutritionBasisG).toBe(100);
    expect(res.isActive).toBe(true);
  });

  it('throws NotFoundException when fetching an inactive food', async () => {
    foodRepo.findOne.mockResolvedValue({ id: 'food-1', isActive: false });

    await expect(service.food('user-1', 'food-1')).rejects.toThrow(
      NotFoundException,
    );
  });

  it('soft-deactivates food on deleteFood', async () => {
    foodRepo.findOne.mockResolvedValue({ id: 'food-1', isActive: true });

    const res = await service.deleteFood('user-1', 'food-1');
    expect(res.isActive).toBe(false);
  });
});
