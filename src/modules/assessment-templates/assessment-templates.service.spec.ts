import { ForbiddenException, NotFoundException } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { AssessmentQuestion } from '../assessment-questions/entities/assessment-question.entity';
import { User } from '../users/entities/user.entity';
import { AccountStatus } from '../users/enums/account-status.enum';
import { AssessmentTemplatesService } from './assessment-templates.service';
import { AssessmentTemplateQuestion } from './entities/assessment-template-question.entity';
import { AssessmentTemplate } from './entities/assessment-template.entity';

describe('AssessmentTemplatesService', () => {
  let service: AssessmentTemplatesService;
  let templateRepo: {
    findAndCount: jest.Mock;
    findOne: jest.Mock;
    create: jest.Mock;
    save: jest.Mock;
    query: jest.Mock;
  };
  let tqRepo: {
    findOne: jest.Mock;
    create: jest.Mock;
    save: jest.Mock;
    delete: jest.Mock;
  };
  let questionRepo: { findOne: jest.Mock };
  let userRepo: { findOne: jest.Mock };

  beforeEach(async () => {
    templateRepo = {
      findAndCount: jest.fn(),
      findOne: jest.fn(),
      create: jest.fn((data) => ({ id: 'tpl-1', ...data })),
      save: jest.fn(async (entity) => entity),
      query: jest.fn(async () => []),
    };
    tqRepo = {
      findOne: jest.fn(),
      create: jest.fn((data) => ({ id: 'tq-1', ...data })),
      save: jest.fn(async (entity) => entity),
      delete: jest.fn(async () => ({ affected: 1 })),
    };
    questionRepo = { findOne: jest.fn() };
    userRepo = {
      findOne: jest.fn(async () => ({
        id: 'user-1',
        status: AccountStatus.ACTIVE,
      })),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        AssessmentTemplatesService,
        { provide: getRepositoryToken(AssessmentTemplate), useValue: templateRepo },
        {
          provide: getRepositoryToken(AssessmentTemplateQuestion),
          useValue: tqRepo,
        },
        { provide: getRepositoryToken(AssessmentQuestion), useValue: questionRepo },
        { provide: getRepositoryToken(User), useValue: userRepo },
      ],
    }).compile();

    service = module.get<AssessmentTemplatesService>(AssessmentTemplatesService);
  });

  it('throws ForbiddenException when actor is inactive', async () => {
    userRepo.findOne.mockResolvedValue(null);

    await expect(service.assessmentTemplates('user-1', 20, 0)).rejects.toThrow(
      ForbiddenException,
    );
  });

  it('creates a draft assessment template', async () => {
    const res = await service.createAssessmentTemplate('user-1', {
      code: 'onboarding_v1',
      name: 'Onboarding Assessment',
    });

    expect(res.code).toBe('onboarding_v1');
    expect(res.status).toBe('draft');
    expect(res.version).toBe(1);
  });

  it('throws NotFoundException when template is missing', async () => {
    templateRepo.findOne.mockResolvedValue(null);

    await expect(service.assessmentTemplate('user-1', 'missing')).rejects.toThrow(
      NotFoundException,
    );
  });
});
