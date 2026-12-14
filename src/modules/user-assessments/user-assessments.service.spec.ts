import {
  BadRequestException,
  ForbiddenException,
  NotFoundException,
} from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { DataSource } from 'typeorm';
import { AssessmentQuestionOption } from '../assessment-questions/entities/assessment-question-option.entity';
import { AssessmentQuestion } from '../assessment-questions/entities/assessment-question.entity';
import { AssessmentTemplateQuestion } from '../assessment-templates/entities/assessment-template-question.entity';
import { AssessmentTemplate } from '../assessment-templates/entities/assessment-template.entity';
import { User } from '../users/entities/user.entity';
import { AccountStatus } from '../users/enums/account-status.enum';
import { UserAssessmentAnswer } from './entities/user-assessment-answer.entity';
import { UserAssessment } from './entities/user-assessment.entity';
import { UserAssessmentsService } from './user-assessments.service';

describe('UserAssessmentsService', () => {
  let service: UserAssessmentsService;
  let assessmentRepo: {
    findAndCount: jest.Mock;
    findOne: jest.Mock;
    create: jest.Mock;
    save: jest.Mock;
  };
  let answerRepo: { find: jest.Mock };
  let userRepo: { findOne: jest.Mock };
  let templateRepo: { findOne: jest.Mock };
  let tqRepo: { find: jest.Mock };
  let questionRepo: { find: jest.Mock };
  let optionRepo: { find: jest.Mock };
  let mockManager: {
    findOne: jest.Mock;
    find: jest.Mock;
    create: jest.Mock;
    save: jest.Mock;
  };
  let dataSource: { transaction: jest.Mock };

  beforeEach(async () => {
    assessmentRepo = {
      findAndCount: jest.fn(),
      findOne: jest.fn(),
      create: jest.fn((data) => ({ id: 'ua-1', ...data })),
      save: jest.fn(async (entity) => entity),
    };
    answerRepo = { find: jest.fn(async () => []) };
    userRepo = {
      findOne: jest.fn(async () => ({
        id: 'user-1',
        status: AccountStatus.ACTIVE,
      })),
    };
    templateRepo = { findOne: jest.fn() };
    tqRepo = { find: jest.fn(async () => []) };
    questionRepo = { find: jest.fn(async () => []) };
    optionRepo = { find: jest.fn(async () => []) };
    mockManager = {
      findOne: jest.fn(),
      find: jest.fn(async () => []),
      create: jest.fn((_entity, data) => ({ id: 'ua-1', ...data })),
      save: jest.fn(async (_entity, data) => data),
    };
    dataSource = {
      transaction: jest.fn(async (cb) => cb(mockManager)),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        UserAssessmentsService,
        { provide: getRepositoryToken(UserAssessment), useValue: assessmentRepo },
        { provide: getRepositoryToken(UserAssessmentAnswer), useValue: answerRepo },
        { provide: getRepositoryToken(User), useValue: userRepo },
        { provide: getRepositoryToken(AssessmentTemplate), useValue: templateRepo },
        {
          provide: getRepositoryToken(AssessmentTemplateQuestion),
          useValue: tqRepo,
        },
        { provide: getRepositoryToken(AssessmentQuestion), useValue: questionRepo },
        {
          provide: getRepositoryToken(AssessmentQuestionOption),
          useValue: optionRepo,
        },
        { provide: DataSource, useValue: dataSource },
      ],
    }).compile();

    service = module.get<UserAssessmentsService>(UserAssessmentsService);
  });

  it('throws ForbiddenException when user is not active', async () => {
    userRepo.findOne.mockResolvedValue(null);

    await expect(service.myAssessments('user-1', 20, 0)).rejects.toThrow(
      ForbiddenException,
    );
  });

  it('throws NotFoundException when starting assessment with missing template', async () => {
    mockManager.findOne
      .mockResolvedValueOnce({ id: 'user-1', status: AccountStatus.ACTIVE })
      .mockResolvedValueOnce(null);

    await expect(
      service.startAssessment('user-1', { templateId: 'missing' }),
    ).rejects.toThrow(NotFoundException);
  });

  it('starts an in_progress assessment for a published template', async () => {
    mockManager.findOne
      .mockResolvedValueOnce({ id: 'user-1', status: AccountStatus.ACTIVE })
      .mockResolvedValueOnce({ id: 'tpl-1', status: 'published' })
      .mockResolvedValueOnce(null);

    const res = await service.startAssessment('user-1', {
      templateId: 'tpl-1',
    });

    expect(res.status).toBe('in_progress');
    expect(res.startedAt).toBeInstanceOf(Date);
  });

  it('throws BadRequestException when completing an already completed assessment', async () => {
    mockManager.findOne.mockResolvedValue({
      id: 'ua-1',
      userId: 'user-1',
      status: 'completed',
    });

    await expect(service.completeAssessment('user-1', 'ua-1')).rejects.toThrow(
      BadRequestException,
    );
  });
});
