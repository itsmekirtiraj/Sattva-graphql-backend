import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';

import { User } from '../users/entities/user.entity';
import { Food } from '../foods/entities/food.entity';
import { UserFoodLikeDislike } from './entities/user-food-like-dislike.entity';
import { FoodLikesDislikesService } from './food-likes-dislikes.service';
import { FoodLikesDislikesResolver } from './food-likes-dislikes.resolver';

@Module({
    imports: [
        TypeOrmModule.forFeature([
            UserFoodLikeDislike,
            User,
            Food,
        ]),
    ],
    providers: [
        FoodLikesDislikesService,
        FoodLikesDislikesResolver,
    ],
})
export class FoodLikesDislikesModule { }