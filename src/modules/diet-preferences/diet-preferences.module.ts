
import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { User } from '../users/entities/user.entity';
import { UserDietPreference } from './entities/user-diet-preference.entity';
import { DietPreferencesService } from './diet-preferences.service';
import { DietPreferencesResolver } from './diet-preferences.resolver';

@Module({
    imports: [
        TypeOrmModule.forFeature([
            UserDietPreference,
            User,
        ]),
    ],
    providers: [
        DietPreferencesService,
        DietPreferencesResolver,
    ],
})
export class DietPreferencesModule { }
