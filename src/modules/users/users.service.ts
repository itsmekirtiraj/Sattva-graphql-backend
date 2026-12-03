
import {
  BadRequestException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { In, Repository } from 'typeorm';
import { UserRole } from '../../common/decorators/roles.decorator';
import { UpdateUserStatusInput } from './dto/update-user-status.input';
import { User } from './entities/user.entity';
import { UserRoleEntity } from './entities/user-role.entity';
import { AccountStatus } from './enums/account-status.enum';

@Injectable()
export class UsersService {
  constructor(
    @InjectRepository(User)
    private readonly usersRepository: Repository<User>,
    @InjectRepository(UserRoleEntity)
    private readonly userRolesRepository: Repository<UserRoleEntity>,
  ) { }

  async findById(id: string): Promise<User> {
    const user = await this.usersRepository.findOne({ where: { id } });
    if (!user) {
      throw new NotFoundException(`User with id "${id}" not found`);
    }
    return user;
  }

  async findByIds(ids: readonly string[]): Promise<User[]> {
    if (ids.length === 0) {
      return [];
    }
    return this.usersRepository.findBy({ id: In([...ids]) });
  }

  async findByPhone(
    phoneCountryCode: string,
    phoneNumber: string,
  ): Promise<User | null> {
    return this.usersRepository.findOne({
      where: { phoneCountryCode, phoneNumber },
    });
  }

  async getUserRoleCodes(userId: string): Promise<string[]> {
    const userRoles = await this.userRolesRepository.find({
      where: { userId },
      relations: { role: true },
    });
    return userRoles
      .map((ur) => ur.role?.code)
      .filter((code): code is string => Boolean(code));
  }

  async findAll(
    adminId: string,
    limit: number,
    offset: number,
  ): Promise<[User[], number]> {
    await this.ensureActiveAdmin(adminId);

    return this.usersRepository.findAndCount({
      order: {
        createdAt: 'DESC',
        id: 'ASC',
      },
      take: limit,
      skip: offset,
    });
  }

  async findUser(
    adminId: string,
    userId: string,
  ): Promise<User> {
    await this.ensureActiveAdmin(adminId);
    return this.findById(userId);
  }

  async updateUserStatus(
    adminId: string,
    input: UpdateUserStatusInput,
  ): Promise<User> {
    await this.ensureActiveAdmin(adminId);

    if (input.status === AccountStatus.DELETED) {
      throw new BadRequestException(
        'Use deleteUser to delete a user account',
      );
    }

    if (
      adminId === input.userId &&
      input.status !== AccountStatus.ACTIVE
    ) {
      throw new BadRequestException(
        'You cannot deactivate or suspend your own account',
      );
    }

    const user = await this.findById(input.userId);

    if (user.status === AccountStatus.DELETED) {
      throw new BadRequestException(
        'Cannot update a deleted account',
      );
    }

    user.status = input.status;

    return this.usersRepository.save(user);
  }

  async deleteUser(
    adminId: string,
    userId: string,
  ): Promise<boolean> {
    await this.ensureActiveAdmin(adminId);

    if (adminId === userId) {
      throw new BadRequestException(
        'You cannot delete your own account',
      );
    }

    await this.usersRepository.manager.transaction(
      async (manager) => {
        const user = await manager.findOne(User, {
          where: { id: userId },
          lock: { mode: 'pessimistic_write' },
        });

        if (!user) {
          throw new NotFoundException(
            `User with id "${userId}" not found`,
          );
        }

        user.status = AccountStatus.DELETED;

        await manager.save(User, user);
        await manager.softDelete(User, userId);
      },
    );

    return true;
  }

  private async ensureActiveAdmin(
    adminId: string,
  ): Promise<void> {
    const user = await this.findById(adminId);

    if (user.status !== AccountStatus.ACTIVE) {
      throw new ForbiddenException(
        'Administrator account is not active',
      );
    }

    const roles = await this.getUserRoleCodes(adminId);

    if (!roles.includes(UserRole.ADMIN)) {
      throw new ForbiddenException(
        'Administrator permissions are required',
      );
    }
  }
}
