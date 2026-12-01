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

import { UserFoodLikeDislike } from './entities/user-food-like-dislike.entity';
import { SetFoodLikeDislikeInput } from './dto/set-food-like-dislike.input';
import { FoodLikesDislikesService } from './food-likes-dislikes.service';

@ObjectType()
class PaginatedUserFoodLikesDislikes extends Paginated(
    UserFoodLikeDislike,
) { }

@Resolver(() => UserFoodLikeDislike)
export class FoodLikesDislikesResolver {
    constructor(
        private readonly foodLikesDislikesService: FoodLikesDislikesService,
    ) { }

    @Query(() => PaginatedUserFoodLikesDislikes)
    async myFoodLikesDislikes(
        @CurrentUser() user: AuthenticatedUser,
        @Args() pagination: PaginationArgs,
    ) {
        return this.foodLikesDislikesService.myFoodLikesDislikes(
            user.id,
            pagination.limit,
            pagination.offset,
        );
    }

    @Mutation(() => UserFoodLikeDislike)
    async setFoodLikeDislike(
        @CurrentUser() user: AuthenticatedUser,
        @Args('input') input: SetFoodLikeDislikeInput,
    ): Promise<UserFoodLikeDislike> {
        return this.foodLikesDislikesService.setFoodLikeDislike(
            user.id,
            input,
        );
    }

    @Mutation(() => Boolean)
    async removeFoodLikeDislike(
        @CurrentUser() user: AuthenticatedUser,
        @Args('id', { type: () => ID }, ParseUUIDPipe)
        id: string,
    ): Promise<boolean> {
        return this.foodLikesDislikesService.removeFoodLikeDislike(
            user.id,
            id,
        );
    }
}