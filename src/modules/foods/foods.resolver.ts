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

import { Food } from './entities/food.entity';
import { CreateFoodInput } from './dto/create-food.input';
import { UpdateFoodInput } from './dto/update-food.input';
import { FoodsService } from './foods.service';

@ObjectType()
class PaginatedFoods extends Paginated(Food) { }

@Resolver(() => Food)
export class FoodsResolver {
    constructor(
        private readonly foodsService: FoodsService,
    ) { }

    @Query(() => PaginatedFoods)
    async foods(
        @CurrentUser() user: AuthenticatedUser,
        @Args() pagination: PaginationArgs,
    ) {
        return this.foodsService.foods(
            user.id,
            pagination.limit,
            pagination.offset,
        );
    }

    @Query(() => Food)
    async food(
        @CurrentUser() user: AuthenticatedUser,
        @Args('id', { type: () => ID }, ParseUUIDPipe)
        id: string,
    ): Promise<Food> {
        return this.foodsService.food(user.id, id);
    }

    @Roles(UserRole.ADMIN, UserRole.DIETITIAN)
    @Mutation(() => Food)
    async createFood(
        @CurrentUser() user: AuthenticatedUser,
        @Args('input') input: CreateFoodInput,
    ): Promise<Food> {
        return this.foodsService.createFood(user.id, input);
    }

    @Roles(UserRole.ADMIN, UserRole.DIETITIAN)
    @Mutation(() => Food)
    async updateFood(
        @CurrentUser() user: AuthenticatedUser,
        @Args('input') input: UpdateFoodInput,
    ): Promise<Food> {
        return this.foodsService.updateFood(user.id, input);
    }

    @Roles(UserRole.ADMIN, UserRole.DIETITIAN)
    @Mutation(() => Food)
    async deleteFood(
        @CurrentUser() user: AuthenticatedUser,
        @Args('id', { type: () => ID }, ParseUUIDPipe)
        id: string,
    ): Promise<Food> {
        return this.foodsService.deleteFood(user.id, id);
    }
}