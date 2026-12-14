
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
import { UserRoleInput } from './dto/user-role.input';
import { User } from './entities/user.entity';
import { Role } from './entities/role.entity';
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
    const user = await this.usersRepository.findOne({
      where: { id },
    });

    if (!user) {
      throw new NotFoundException(
        `User with id "${id}" not found`,
      );
    }

    return user;
  }

  async findByIds(ids: readonly string[]): Promise<User[]> {
    if (ids.length === 0) {
      return [];
    }

    return this.usersRepository.findBy({
      id: In([...ids]),
    });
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
    actorId: string,
    limit: number,
    offset: number,
  ): Promise<[User[], number]> {
    await this.ensureActiveWithRoles(actorId, [
      UserRole.ADMIN,
      UserRole.DIETITIAN,
    ]);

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
    actorId: string,
    userId: string,
  ): Promise<User> {
    await this.ensureActiveWithRoles(actorId, [
      UserRole.ADMIN,
      UserRole.DIETITIAN,
    ]);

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

  async findAllRoles(adminId: string): Promise<Role[]> {
    await this.ensureActiveAdmin(adminId);

    return this.usersRepository.manager.find(Role, {
      order: { id: 'ASC' },
    });
  }

  async assignUserRole(
    adminId: string,
    input: UserRoleInput,
  ): Promise<boolean> {
    await this.ensureActiveAdmin(adminId);

    await this.usersRepository.manager.transaction(
      async (manager) => {
        const user = await manager.findOne(User, {
          where: { id: input.userId },
          lock: { mode: 'pessimistic_write' },
        });

        if (!user) {
          throw new NotFoundException('User not found');
        }

        if (user.status !== AccountStatus.ACTIVE) {
          throw new BadRequestException(
            'Roles can only be assigned to active users',
          );
        }

        const role = await manager.findOne(Role, {
          where: { id: input.roleId },
        });

        if (!role) {
          throw new NotFoundException('Role not found');
        }

        const existing = await manager.findOne(
          UserRoleEntity,
          {
            where: {
              userId: input.userId,
              roleId: input.roleId,
            },
          },
        );

        if (existing) {
          return;
        }

        const userRole = manager.create(UserRoleEntity, {
          userId: input.userId,
          roleId: input.roleId,
          assignedAt: new Date(),
        });

        await manager.save(UserRoleEntity, userRole);
      },
    );

    return true;
  }

  async revokeUserRole(
    adminId: string,
    input: UserRoleInput,
  ): Promise<boolean> {
    await this.ensureActiveAdmin(adminId);

    await this.usersRepository.manager.transaction(
      async (manager) => {
        const user = await manager.findOne(User, {
          where: { id: input.userId },
          lock: { mode: 'pessimistic_write' },
        });

        if (!user) {
          throw new NotFoundException('User not found');
        }

        const role = await manager.findOne(Role, {
          where: { id: input.roleId },
        });

        if (!role) {
          throw new NotFoundException('Role not found');
        }

        if (role.code === UserRole.USER) {
          throw new BadRequestException(
            'The default USER role cannot be revoked',
          );
        }

        if (
          adminId === input.userId &&
          role.code === UserRole.ADMIN
        ) {
          throw new BadRequestException(
            'You cannot revoke your own ADMIN role',
          );
        }

        const existing = await manager.findOne(
          UserRoleEntity,
          {
            where: {
              userId: input.userId,
              roleId: input.roleId,
            },
          },
        );

        if (!existing) {
          throw new NotFoundException(
            'Role is not assigned to this user',
          );
        }

        await manager.delete(UserRoleEntity, {
          userId: input.userId,
          roleId: input.roleId,
        });
      },
    );

    return true;
  }

  private async ensureActiveAdmin(
    adminId: string,
  ): Promise<void> {
    await this.ensureActiveWithRoles(adminId, [UserRole.ADMIN]);
  }

  private async ensureActiveWithRoles(
    actorId: string,
    allowedRoles: UserRole[],
  ): Promise<void> {
    const user = await this.findById(actorId);

    if (user.status !== AccountStatus.ACTIVE) {
      throw new ForbiddenException(
        'User account is not active',
      );
    }

    const roles = await this.getUserRoleCodes(actorId);
    const hasRole = allowedRoles.some((role) => roles.includes(role));

    if (!hasRole) {
      throw new ForbiddenException(
        'Insufficient role permissions',
      );
    }
  }
}
