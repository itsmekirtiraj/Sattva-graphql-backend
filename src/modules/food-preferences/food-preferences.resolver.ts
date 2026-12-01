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
import { PaginationArgs } from '../../common/pagination/pagination.args';
import { Paginated } from '../../common/pagination/paginated.type';
import { UserFoodPreference } from './entities/user-food-preference.entity';
import { AddFoodPreferenceInput } from './dto/add-food-preference.input';
import { UpdateFoodPreferenceInput } from './dto/update-food-preference.input';
import { FoodPreferencesService } from './food-preferences.service';

@ObjectType()
class PaginatedUserFoodPreferences extends Paginated(
    UserFoodPreference,
) { }

@Resolver(() => UserFoodPreference)
export class FoodPreferencesResolver {
    constructor(
        private readonly foodPreferencesService: FoodPreferencesService,
    ) { }

    @Query(() => PaginatedUserFoodPreferences)
    async myFoodPreferences(
        @CurrentUser() user: AuthenticatedUser,
        @Args() pagination: PaginationArgs,
    ) {
        return this.foodPreferencesService.myFoodPreferences(
            user.id,
            pagination.limit,
            pagination.offset,
        );
    }

    @Mutation(() => UserFoodPreference)
    async addFoodPreference(
        @CurrentUser() user: AuthenticatedUser,
        @Args('input') input: AddFoodPreferenceInput,
    ): Promise<UserFoodPreference> {
        return this.foodPreferencesService.addFoodPreference(
            user.id,
            input,
        );
    }

    @Mutation(() => UserFoodPreference)
    async updateFoodPreference(
        @CurrentUser() user: AuthenticatedUser,
        @Args('input') input: UpdateFoodPreferenceInput,
    ): Promise<UserFoodPreference> {
        return this.foodPreferencesService.updateFoodPreference(
            user.id,
            input,
        );
    }

    @Mutation(() => UserFoodPreference)
    async removeFoodPreference(
        @CurrentUser() user: AuthenticatedUser,
        @Args('id', { type: () => ID }, ParseUUIDPipe) id: string,
    ): Promise<UserFoodPreference> {
        return this.foodPreferencesService.removeFoodPreference(
            user.id,
            id,
        );
    }
}