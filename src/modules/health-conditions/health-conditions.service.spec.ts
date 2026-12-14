import { ForbiddenException, NotFoundException } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { User } from '../users/entities/user.entity';
import { AccountStatus } from '../users/enums/account-status.enum';
import { HealthCondition } from './entities/health-condition.entity';
import { UserHealthCondition } from './entities/user-health-condition.entity';
import { HealthConditionsService } from './health-conditions.service';

describe('HealthConditionsService', () => {
  let service: HealthConditionsService;
  let conditionRepo: {
    findAndCount: jest.Mock;
    findOne: jest.Mock;
    create: jest.Mock;
    save: jest.Mock;
  };
  let userConditionRepo: {
    findAndCount: jest.Mock;
    findOne: jest.Mock;
    create: jest.Mock;
    save: jest.Mock;
  };
  let userRepo: { findOne: jest.Mock };

  beforeEach(async () => {
    conditionRepo = {
      findAndCount: jest.fn(),
      findOne: jest.fn(),
      create: jest.fn((data) => ({ id: 'hc-1', ...data })),
      save: jest.fn(async (entity) => entity),
    };
    userConditionRepo = {
      findAndCount: jest.fn(),
      findOne: jest.fn(),
      create: jest.fn((data) => ({ id: 'uhc-1', ...data })),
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
        HealthConditionsService,
        { provide: getRepositoryToken(HealthCondition), useValue: conditionRepo },
        {
          provide: getRepositoryToken(UserHealthCondition),
          useValue: userConditionRepo,
        },
        { provide: getRepositoryToken(User), useValue: userRepo },
      ],
    }).compile();

    service = module.get<HealthConditionsService>(HealthConditionsService);
  });

  it('throws ForbiddenException when user is inactive', async () => {
    userRepo.findOne.mockResolvedValue(null);

    await expect(service.healthConditions('user-1', 20, 0)).rejects.toThrow(
      ForbiddenException,
    );
  });

  it('creates a health condition in the catalog', async () => {
    const res = await service.createHealthCondition('user-1', {
      code: 'pcos',
      name: 'PCOS',
      category: 'endocrine',
    });

    expect(res.code).toBe('pcos');
    expect(res.isActive).toBe(true);
  });

  it('throws NotFoundException when adding an inactive or missing health condition', async () => {
    conditionRepo.findOne.mockResolvedValue(null);

    await expect(
      service.addUserHealthCondition('user-1', {
        healthConditionId: 'missing',
      }),
    ).rejects.toThrow(NotFoundException);
  });
});
