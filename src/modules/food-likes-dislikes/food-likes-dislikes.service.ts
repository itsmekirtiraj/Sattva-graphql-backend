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
import { Food } from '../foods/entities/food.entity';
import { UserFoodLikeDislike } from './entities/user-food-like-dislike.entity';
import { SetFoodLikeDislikeInput } from './dto/set-food-like-dislike.input';

@Injectable()
export class FoodLikesDislikesService {
    constructor(
        @InjectRepository(UserFoodLikeDislike)
        private readonly preferenceRepository: Repository<UserFoodLikeDislike>,

        @InjectRepository(User)
        private readonly userRepository: Repository<User>,

        @InjectRepository(Food)
        private readonly foodRepository: Repository<Food>,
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

    async myFoodLikesDislikes(
        userId: string,
        limit: number,
        offset: number,
    ) {
        await this.checkActiveUser(userId);

        const [items, total] =
            await this.preferenceRepository.findAndCount({
                where: { userId },
                order: {
                    createdAt: 'DESC',
                    id: 'DESC',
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

    async setFoodLikeDislike(
        userId: string,
        input: SetFoodLikeDislikeInput,
    ): Promise<UserFoodLikeDislike> {
        await this.checkActiveUser(userId);

        const food = await this.foodRepository.findOne({
            where: {
                id: input.foodId,
                isActive: true,
            },
        });

        if (!food) {
            throw new NotFoundException('Active food not found');
        }

        let preference = await this.preferenceRepository.findOne({
            where: {
                userId,
                foodId: input.foodId,
            },
        });

        if (!preference) {
            preference = this.preferenceRepository.create({
                userId,
                foodId: input.foodId,
                preferenceType: input.preferenceType,
                notes: null,
            });
        }

        preference.preferenceType = input.preferenceType;

        if (input.notes !== undefined) {
            preference.notes = input.notes;
        }

        try {
            return await this.preferenceRepository.save(preference);
        } catch (error) {
            if (
                error instanceof QueryFailedError &&
                error.driverError?.code === '23505'
            ) {
                throw new ConflictException(
                    'A preference already exists for this food',
                );
            }

            throw error;
        }
    }

    async removeFoodLikeDislike(
        userId: string,
        id: string,
    ): Promise<boolean> {
        await this.checkActiveUser(userId);

        const result = await this.preferenceRepository.delete({
            id,
            userId,
        });

        if (!result.affected) {
            throw new NotFoundException('Food preference not found');
        }

        return true;
    }
}