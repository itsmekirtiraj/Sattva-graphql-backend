import { ForbiddenException, NotFoundException } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { User } from '../users/entities/user.entity';
import { AccountStatus } from '../users/enums/account-status.enum';
import { ConsentsService } from './consents.service';
import { UserConsent } from './entities/user-consent.entity';
import { ConsentType } from './enums/consent-type.enum';

describe('ConsentsService', () => {
  let service: ConsentsService;
  let consentRepo: {
    findAndCount: jest.Mock;
    findOne: jest.Mock;
    create: jest.Mock;
    save: jest.Mock;
  };
  let userRepo: { findOne: jest.Mock };

  beforeEach(async () => {
    consentRepo = {
      findAndCount: jest.fn(),
      findOne: jest.fn(),
      create: jest.fn((data) => ({ id: 'consent-1', ...data })),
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
        ConsentsService,
        { provide: getRepositoryToken(UserConsent), useValue: consentRepo },
        { provide: getRepositoryToken(User), useValue: userRepo },
      ],
    }).compile();

    service = module.get<ConsentsService>(ConsentsService);
  });

  it('throws ForbiddenException when user is not active', async () => {
    userRepo.findOne.mockResolvedValue(null);

    await expect(
      service.myConsents('user-1', { limit: 20, offset: 0 }),
    ).rejects.toThrow(ForbiddenException);
  });

  it('grants consent for an active user', async () => {
    const res = await service.grantConsent('user-1', {
      consentType: ConsentType.PRIVACY_POLICY,
      policyVersion: 'v1.0',
    });

    expect(res.granted).toBe(true);
    expect(res.consentType).toBe(ConsentType.PRIVACY_POLICY);
    expect(res.grantedAt).toBeInstanceOf(Date);
  });

  it('withdraws an existing granted consent', async () => {
    consentRepo.findOne.mockResolvedValue({
      id: 'consent-1',
      userId: 'user-1',
      granted: true,
    });

    const res = await service.withdrawConsent('user-1', 'consent-1');

    expect(res.granted).toBe(false);
    expect(res.withdrawnAt).toBeInstanceOf(Date);
  });

  it('throws NotFoundException when withdrawing missing consent', async () => {
    consentRepo.findOne.mockResolvedValue(null);

    await expect(service.withdrawConsent('user-1', 'missing')).rejects.toThrow(
      NotFoundException,
    );
  });
});
