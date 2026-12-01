import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { User } from '../users/entities/user.entity';
import { UserFoodPreference } from './entities/user-food-preference.entity';
import { FoodPreferencesService } from './food-preferences.service';
import { FoodPreferencesResolver } from './food-preferences.resolver';

@Module({
    imports: [
        TypeOrmModule.forFeature([
            UserFoodPreference,
            User,
        ]),
    ],
    providers: [
        FoodPreferencesService,
        FoodPreferencesResolver,
    ],
})
export class FoodPreferencesModule { }