import { ForbiddenException, NotFoundException } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { User } from '../users/entities/user.entity';
import { AccountStatus } from '../users/enums/account-status.enum';
import { DevicesService } from './devices.service';
import { UserDevice } from './entities/user-device.entity';
import { DevicePlatform } from './enums/device-platform.enum';
import { DeviceStatus } from './enums/device-status.enum';

describe('DevicesService', () => {
  let service: DevicesService;
  let deviceRepo: {
    findAndCount: jest.Mock;
    findOne: jest.Mock;
    create: jest.Mock;
    save: jest.Mock;
  };
  let userRepo: { findOne: jest.Mock };

  beforeEach(async () => {
    deviceRepo = {
      findAndCount: jest.fn(),
      findOne: jest.fn(),
      create: jest.fn((data) => ({ id: 'dev-1', ...data })),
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
        DevicesService,
        { provide: getRepositoryToken(UserDevice), useValue: deviceRepo },
        { provide: getRepositoryToken(User), useValue: userRepo },
      ],
    }).compile();

    service = module.get<DevicesService>(DevicesService);
  });

  it('throws ForbiddenException when user is inactive', async () => {
    userRepo.findOne.mockResolvedValue(null);

    await expect(service.myDevices('user-1', 20, 0)).rejects.toThrow(
      ForbiddenException,
    );
  });

  it('registers a new device with ACTIVE status', async () => {
    deviceRepo.findOne.mockResolvedValue(null);

    const res = await service.registerDevice('user-1', {
      deviceId: 'pixel-8',
      platform: DevicePlatform.ANDROID,
      deviceName: 'Pixel 8',
    });

    expect(res.deviceId).toBe('pixel-8');
    expect(res.status).toBe(DeviceStatus.ACTIVE);
  });

  it('throws NotFoundException when device is not owned or missing', async () => {
    deviceRepo.findOne.mockResolvedValue(null);

    await expect(service.myDevice('user-1', 'missing')).rejects.toThrow(
      NotFoundException,
    );
  });

  it('revokes an existing device', async () => {
    deviceRepo.findOne.mockResolvedValue({
      id: 'dev-1',
      userId: 'user-1',
      status: DeviceStatus.ACTIVE,
    });

    const res = await service.revokeDevice('user-1', 'dev-1');

    expect(res.status).toBe(DeviceStatus.REVOKED);
    expect(res.revokedAt).toBeInstanceOf(Date);
  });
});
