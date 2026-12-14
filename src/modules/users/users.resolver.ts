
import { ParseUUIDPipe, UseGuards } from '@nestjs/common';
import {
  Args,
  ID,
  Mutation,
  ObjectType,
  Parent,
  Query,
  ResolveField,
  Resolver,
} from '@nestjs/graphql';
import {
  AuthenticatedUser,
  CurrentUser,
} from '../../common/decorators/current-user.decorator';
import {
  Roles,
  UserRole,
} from '../../common/decorators/roles.decorator';
import { RolesGuard } from '../../common/guards/roles.guard';
import { PaginationArgs } from '../../common/pagination/pagination.args';
import { Paginated } from '../../common/pagination/paginated.type';
import { UpdateUserStatusInput } from './dto/update-user-status.input';
import { UserRoleInput } from './dto/user-role.input';
import { Role } from './entities/role.entity';
import { UserProfile } from './entities/user-profile.entity';
import { User } from './entities/user.entity';
import { UserProfileService } from './user-profile.service';
import { UsersService } from './users.service';

@ObjectType()
export class PaginatedUsers extends Paginated(User) { }

@Resolver(() => User)
export class UsersResolver {
  constructor(
    private readonly usersService: UsersService,
    private readonly userProfileService: UserProfileService,
  ) { }

  @Query(() => User, {
    description: 'Get the currently authenticated user',
  })
  async me(
    @CurrentUser() currentUser: AuthenticatedUser,
  ): Promise<User> {
    return this.usersService.findById(currentUser.id);
  }

  @ResolveField(() => UserProfile, {
    nullable: true,
    description: 'User profile details',
  })
  async profile(
    @Parent() user: User,
  ): Promise<UserProfile | null> {
    return this.userProfileService.findByUserId(user.id);
  }

  @UseGuards(RolesGuard)
  @Roles(UserRole.ADMIN, UserRole.DIETITIAN)
  @Query(() => PaginatedUsers, {
    description: 'Get a paginated list of registered users',
  })
  async users(
    @CurrentUser() currentUser: AuthenticatedUser,
    @Args() pagination: PaginationArgs,
  ): Promise<PaginatedUsers> {
    const [items, total] = await this.usersService.findAll(
      currentUser.id,
      pagination.limit,
      pagination.offset,
    );

    return {
      items,
      total,
      hasMore: pagination.offset + items.length < total,
    };
  }

  @UseGuards(RolesGuard)
  @Roles(UserRole.ADMIN, UserRole.DIETITIAN)
  @Query(() => User, {
    description: 'Get a registered user by ID',
  })
  async user(
    @CurrentUser() currentUser: AuthenticatedUser,
    @Args('id', { type: () => ID }, ParseUUIDPipe)
    id: string,
  ): Promise<User> {
    return this.usersService.findUser(currentUser.id, id);
  }

  @UseGuards(RolesGuard)
  @Roles(UserRole.ADMIN)
  @Mutation(() => User, {
    description: 'Update the status of a user account',
  })
  async updateUserStatus(
    @CurrentUser() currentUser: AuthenticatedUser,
    @Args('input') input: UpdateUserStatusInput,
  ): Promise<User> {
    return this.usersService.updateUserStatus(
      currentUser.id,
      input,
    );
  }

  @UseGuards(RolesGuard)
  @Roles(UserRole.ADMIN)
  @Mutation(() => Boolean, {
    description: 'Soft-delete a user account',
  })
  async deleteUser(
    @CurrentUser() currentUser: AuthenticatedUser,
    @Args('id', { type: () => ID }, ParseUUIDPipe)
    id: string,
  ): Promise<boolean> {
    return this.usersService.deleteUser(currentUser.id, id);
  }

  @UseGuards(RolesGuard)
  @Roles(UserRole.ADMIN)
  @Query(() => [Role], {
    description: 'Get all available system roles',
  })
  async roles(
    @CurrentUser() currentUser: AuthenticatedUser,
  ): Promise<Role[]> {
    return this.usersService.findAllRoles(currentUser.id);
  }

  @UseGuards(RolesGuard)
  @Roles(UserRole.ADMIN)
  @Mutation(() => Boolean, {
    description: 'Assign a system role to a user',
  })
  async assignUserRole(
    @CurrentUser() currentUser: AuthenticatedUser,
    @Args('input') input: UserRoleInput,
  ): Promise<boolean> {
    return this.usersService.assignUserRole(
      currentUser.id,
      input,
    );
  }

  @UseGuards(RolesGuard)
  @Roles(UserRole.ADMIN)
  @Mutation(() => Boolean, {
    description: 'Revoke a system role from a user',
  })
  async revokeUserRole(
    @CurrentUser() currentUser: AuthenticatedUser,
    @Args('input') input: UserRoleInput,
  ): Promise<boolean> {
    return this.usersService.revokeUserRole(
      currentUser.id,
      input,
    );
  }
}
