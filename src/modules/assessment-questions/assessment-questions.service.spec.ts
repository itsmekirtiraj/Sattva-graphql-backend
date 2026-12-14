import {
  BadRequestException,
  ForbiddenException,
  NotFoundException,
} from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { User } from '../users/entities/user.entity';
import { AccountStatus } from '../users/enums/account-status.enum';
import { AssessmentQuestionsService } from './assessment-questions.service';
import { AssessmentQuestionOption } from './entities/assessment-question-option.entity';
import { AssessmentQuestion } from './entities/assessment-question.entity';

describe('AssessmentQuestionsService', () => {
  let service: AssessmentQuestionsService;
  let questionRepo: {
    findAndCount: jest.Mock;
    findOne: jest.Mock;
    create: jest.Mock;
    save: jest.Mock;
  };
  let optionRepo: {
    findOne: jest.Mock;
    create: jest.Mock;
    save: jest.Mock;
  };
  let userRepo: { findOne: jest.Mock };

  beforeEach(async () => {
    questionRepo = {
      findAndCount: jest.fn(),
      findOne: jest.fn(),
      create: jest.fn((data) => ({ id: 'q-1', ...data })),
      save: jest.fn(async (entity) => entity),
    };
    optionRepo = {
      findOne: jest.fn(),
      create: jest.fn((data) => ({ id: 'opt-1', ...data })),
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
        AssessmentQuestionsService,
        { provide: getRepositoryToken(AssessmentQuestion), useValue: questionRepo },
        {
          provide: getRepositoryToken(AssessmentQuestionOption),
          useValue: optionRepo,
        },
        { provide: getRepositoryToken(User), useValue: userRepo },
      ],
    }).compile();

    service = module.get<AssessmentQuestionsService>(AssessmentQuestionsService);
  });

  it('throws ForbiddenException when actor is not active', async () => {
    userRepo.findOne.mockResolvedValue(null);

    await expect(service.assessmentQuestions('user-1', 20, 0)).rejects.toThrow(
      ForbiddenException,
    );
  });

  it('throws BadRequestException when validationRules is invalid JSON', async () => {
    await expect(
      service.createAssessmentQuestion('user-1', {
        questionKey: 'water_intake',
        questionText: 'Water intake?',
        questionType: 'number',
        category: 'hydration',
        validationRules: '{bad-json',
      }),
    ).rejects.toThrow(BadRequestException);
  });

  it('creates an assessment question with valid JSON rules', async () => {
    const res = await service.createAssessmentQuestion('user-1', {
      questionKey: 'water_intake',
      questionText: 'Water intake?',
      questionType: 'number',
      category: 'hydration',
      validationRules: '{"min":0,"max":20}',
    });

    expect(res.questionKey).toBe('water_intake');
    expect(res.isActive).toBe(true);
  });

  it('throws NotFoundException when question does not exist', async () => {
    questionRepo.findOne.mockResolvedValue(null);

    await expect(service.assessmentQuestion('user-1', 'missing')).rejects.toThrow(
      NotFoundException,
    );
  });
});
