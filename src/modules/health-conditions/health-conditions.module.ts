
import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { User } from '../users/entities/user.entity';
import { HealthCondition } from './entities/health-condition.entity';
import { UserHealthCondition } from './entities/user-health-condition.entity';
import { HealthConditionsService } from './health-conditions.service';
import { HealthConditionsResolver } from './health-conditions.resolver';

@Module({
    imports: [
        TypeOrmModule.forFeature([
            HealthCondition,
            UserHealthCondition,
            User,
        ]),
    ],
    providers: [
        HealthConditionsService,
        HealthConditionsResolver,
    ],
})
export class HealthConditionsModule { }
