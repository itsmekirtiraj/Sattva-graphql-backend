import {
    ConflictException,
    ForbiddenException,
    Injectable,
    NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { QueryFailedError, Repository } from 'typeorm';

import { User } from '../users/entities/user.entity';
import { AccountStatus } from '../users/enums/account-status.enum';

import { Food } from './entities/food.entity';
import { CreateFoodInput } from './dto/create-food.input';
import { UpdateFoodInput } from './dto/update-food.input';

@Injectable()
export class FoodsService {
    constructor(
        @InjectRepository(Food)
        private readonly foodRepository: Repository<Food>,

        @InjectRepository(User)
        private readonly userRepository: Repository<User>,
    ) { }

    private async checkActiveUser(userId: string): Promise<void> {
        const user = await this.userRepository.findOne({
            where: {
                id: userId,
                status: AccountStatus.ACTIVE,
            },
        });

        if (!user) {
            throw new ForbiddenException('User account is not active');
        }
    }

    private async findFood(id: string): Promise<Food> {
        const food = await this.foodRepository.findOne({
            where: { id },
        });

        if (!food) {
            throw new NotFoundException('Food not found');
        }

        return food;
    }

    private async saveFood(food: Food): Promise<Food> {
        try {
            return await this.foodRepository.save(food);
        } catch (error) {
            if (
                error instanceof QueryFailedError &&
                error.driverError?.code === '23505'
            ) {
                throw new ConflictException('Food code already exists');
            }

            throw error;
        }
    }

    async foods(userId: string, limit: number, offset: number) {
        await this.checkActiveUser(userId);

        const [items, total] = await this.foodRepository.findAndCount({
            where: {
                isActive: true,
            },
            order: {
                name: 'ASC',
                id: 'ASC',
            },
            take: limit,
            skip: offset,
        });

        return {
            items,
            total,
            hasMore: offset + items.length < total,
        };
    }

    async food(userId: string, id: string): Promise<Food> {
        await this.checkActiveUser(userId);

        const food = await this.findFood(id);

        if (!food.isActive) {
            throw new NotFoundException('Food not found');
        }

        return food;
    }

    async createFood(
        userId: string,
        input: CreateFoodInput,
    ): Promise<Food> {
        await this.checkActiveUser(userId);

        const food = this.foodRepository.create({
            foodCode: input.foodCode.trim(),
            name: input.name.trim(),
            category: input.category ?? null,
            description: input.description ?? null,
            caloriesKcal: input.caloriesKcal ?? null,
            proteinG: input.proteinG ?? null,
            carbohydratesG: input.carbohydratesG ?? null,
            fatG: input.fatG ?? null,
            fiberG: input.fiberG ?? null,
            nutritionBasisG: input.nutritionBasisG ?? 100,
            isActive: true,
        });

        return this.saveFood(food);
    }

    async updateFood(
        userId: string,
        input: UpdateFoodInput,
    ): Promise<Food> {
        await this.checkActiveUser(userId);

        const food = await this.findFood(input.id);

        if (input.foodCode !== undefined) {
            food.foodCode = input.foodCode.trim();
        }

        if (input.name !== undefined) {
            food.name = input.name.trim();
        }

        if (input.category !== undefined) {
            food.category = input.category;
        }

        if (input.description !== undefined) {
            food.description = input.description;
        }

        if (input.caloriesKcal !== undefined) {
            food.caloriesKcal = input.caloriesKcal;
        }

        if (input.proteinG !== undefined) {
            food.proteinG = input.proteinG;
        }

        if (input.carbohydratesG !== undefined) {
            food.carbohydratesG = input.carbohydratesG;
        }

        if (input.fatG !== undefined) {
            food.fatG = input.fatG;
        }

        if (input.fiberG !== undefined) {
            food.fiberG = input.fiberG;
        }

        if (input.nutritionBasisG !== undefined) {
            food.nutritionBasisG = input.nutritionBasisG;
        }

        if (input.isActive !== undefined) {
            food.isActive = input.isActive;
        }

        return this.saveFood(food);
    }

    async deleteFood(
        userId: string,
        id: string,
    ): Promise<Food> {
        await this.checkActiveUser(userId);

        const food = await this.findFood(id);

        if (!food.isActive) {
            return food;
        }

        food.isActive = false;

        return this.saveFood(food);
    }
}