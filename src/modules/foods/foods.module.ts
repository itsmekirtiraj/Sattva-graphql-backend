import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';

import { User } from '../users/entities/user.entity';

import { Food } from './entities/food.entity';
import { FoodsService } from './foods.service';
import { FoodsResolver } from './foods.resolver';

@Module({
    imports: [
        TypeOrmModule.forFeature([
            Food,
            User,
        ]),
    ],
    providers: [
        FoodsService,
        FoodsResolver,
    ],
})
export class FoodsModule { }