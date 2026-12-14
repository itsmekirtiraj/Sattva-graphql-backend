import {
  BadRequestException,
  ForbiddenException,
  NotFoundException,
} from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { UserRole } from '../../common/decorators/roles.decorator';
import { UserRoleEntity } from './entities/user-role.entity';
import { User } from './entities/user.entity';
import { AccountStatus } from './enums/account-status.enum';
import { UsersService } from './users.service';

describe('UsersService', () => {
  let service: UsersService;
  let usersRepo: {
    findOne: jest.Mock;
    findBy: jest.Mock;
    findAndCount: jest.Mock;
    save: jest.Mock;
  };
  let userRolesRepo: {
    find: jest.Mock;
  };

  beforeEach(async () => {
    usersRepo = {
      findOne: jest.fn(),
      findBy: jest.fn(),
      findAndCount: jest.fn(async () => [[], 0]),
      save: jest.fn(async (entity) => entity),
    };
    userRolesRepo = {
      find: jest.fn(),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        UsersService,
        { provide: getRepositoryToken(User), useValue: usersRepo },
        { provide: getRepositoryToken(UserRoleEntity), useValue: userRolesRepo },
      ],
    }).compile();

    service = module.get<UsersService>(UsersService);
  });

  it('throws NotFoundException when user is not found by ID', async () => {
    usersRepo.findOne.mockResolvedValue(null);

    await expect(service.findById('missing')).rejects.toThrow(NotFoundException);
  });

  it('allows DIETITIAN to list users via findAll', async () => {
    usersRepo.findOne.mockResolvedValue({
      id: 'dietitian-1',
      status: AccountStatus.ACTIVE,
    });
    userRolesRepo.find.mockResolvedValue([
      { role: { code: UserRole.DIETITIAN } },
    ]);

    await expect(service.findAll('dietitian-1', 20, 0)).resolves.toEqual([
      [],
      0,
    ]);
  });

  it('blocks USER from listing users via findAll', async () => {
    usersRepo.findOne.mockResolvedValue({
      id: 'user-1',
      status: AccountStatus.ACTIVE,
    });
    userRolesRepo.find.mockResolvedValue([{ role: { code: UserRole.USER } }]);

    await expect(service.findAll('user-1', 20, 0)).rejects.toThrow(
      ForbiddenException,
    );
  });

  it('prevents ADMIN from suspending their own account', async () => {
    usersRepo.findOne.mockResolvedValue({
      id: 'admin-1',
      status: AccountStatus.ACTIVE,
    });
    userRolesRepo.find.mockResolvedValue([{ role: { code: UserRole.ADMIN } }]);

    await expect(
      service.updateUserStatus('admin-1', {
        userId: 'admin-1',
        status: AccountStatus.SUSPENDED,
      }),
    ).rejects.toThrow(BadRequestException);
  });
});
