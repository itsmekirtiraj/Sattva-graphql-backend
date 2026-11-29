
import { ParseUUIDPipe } from '@nestjs/common';
import {
    Args,
    ID,
    Mutation,
    ObjectType,
    Query,
    Resolver,
} from '@nestjs/graphql';
import {
    CurrentUser,
    AuthenticatedUser,
} from '../../common/decorators/current-user.decorator';
import {
    Roles,
    UserRole,
} from '../../common/decorators/roles.decorator';
import { PaginationArgs } from '../../common/pagination/pagination.args';
import { Paginated } from '../../common/pagination/paginated.type';
import { HealthConditionsService } from './health-conditions.service';
import { HealthCondition } from './entities/health-condition.entity';
import { UserHealthCondition } from './entities/user-health-condition.entity';
import { CreateHealthConditionInput } from './dto/create-health-condition.input';
import { UpdateHealthConditionInput } from './dto/update-health-condition.input';
import { AddUserHealthConditionInput } from './dto/add-user-health-condition.input';
import { UpdateUserHealthConditionInput } from './dto/update-user-health-condition.input';

@ObjectType()
class PaginatedHealthConditions extends Paginated(HealthCondition) { }

@ObjectType()
class PaginatedUserHealthConditions extends Paginated(
    UserHealthCondition,
) { }

@Resolver()
export class HealthConditionsResolver {
    constructor(
        private readonly healthConditionsService: HealthConditionsService,
    ) { }

    @Query(() => PaginatedHealthConditions)
    async healthConditions(
        @CurrentUser() user: AuthenticatedUser,
        @Args() pagination: PaginationArgs,
    ) {
        return this.healthConditionsService.healthConditions(
            user.id,
            pagination.limit,
            pagination.offset,
        );
    }

    @Query(() => HealthCondition)
    async healthCondition(
        @CurrentUser() user: AuthenticatedUser,
        @Args('id', { type: () => ID }, ParseUUIDPipe) id: string,
    ) {
        return this.healthConditionsService.healthCondition(
            user.id,
            id,
        );
    }

    @Roles(UserRole.ADMIN)
    @Mutation(() => HealthCondition)
    async createHealthCondition(
        @CurrentUser() user: AuthenticatedUser,
        @Args('input') input: CreateHealthConditionInput,
    ) {
        return this.healthConditionsService.createHealthCondition(
            user.id,
            input,
        );
    }

    @Roles(UserRole.ADMIN)
    @Mutation(() => HealthCondition)
    async updateHealthCondition(
        @CurrentUser() user: AuthenticatedUser,
        @Args('input') input: UpdateHealthConditionInput,
    ) {
        return this.healthConditionsService.updateHealthCondition(
            user.id,
            input,
        );
    }

    @Roles(UserRole.ADMIN)
    @Mutation(() => HealthCondition)
    async deleteHealthCondition(
        @CurrentUser() user: AuthenticatedUser,
        @Args('id', { type: () => ID }, ParseUUIDPipe) id: string,
    ) {
        return this.healthConditionsService.deleteHealthCondition(
            user.id,
            id,
        );
    }

    @Query(() => PaginatedUserHealthConditions)
    async myHealthConditions(
        @CurrentUser() user: AuthenticatedUser,
        @Args() pagination: PaginationArgs,
    ) {
        return this.healthConditionsService.myHealthConditions(
            user.id,
            pagination.limit,
            pagination.offset,
        );
    }

    @Query(() => UserHealthCondition)
    async myHealthCondition(
        @CurrentUser() user: AuthenticatedUser,
        @Args('id', { type: () => ID }, ParseUUIDPipe) id: string,
    ) {
        return this.healthConditionsService.myHealthCondition(
            user.id,
            id,
        );
    }

    @Mutation(() => UserHealthCondition)
    async addUserHealthCondition(
        @CurrentUser() user: AuthenticatedUser,
        @Args('input') input: AddUserHealthConditionInput,
    ) {
        return this.healthConditionsService.addUserHealthCondition(
            user.id,
            input,
        );
    }

    @Mutation(() => UserHealthCondition)
    async updateUserHealthCondition(
        @CurrentUser() user: AuthenticatedUser,
        @Args('input') input: UpdateUserHealthConditionInput,
    ) {
        return this.healthConditionsService.updateUserHealthCondition(
            user.id,
            input,
        );
    }

    @Mutation(() => UserHealthCondition)
    async removeUserHealthCondition(
        @CurrentUser() user: AuthenticatedUser,
        @Args('id', { type: () => ID }, ParseUUIDPipe) id: string,
    ) {
        return this.healthConditionsService.removeUserHealthCondition(
            user.id,
            id,
        );
    }
}
