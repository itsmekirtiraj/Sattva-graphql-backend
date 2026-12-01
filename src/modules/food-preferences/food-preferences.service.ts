import {
    BadRequestException,
    ConflictException,
    ForbiddenException,
    Injectable,
    NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { User } from '../users/entities/user.entity';
import { AccountStatus } from '../users/enums/account-status.enum';
import { UserFoodPreference } from './entities/user-food-preference.entity';
import { FoodPreferenceCategory } from './enums/food-preference-category.enum';
import { AddFoodPreferenceInput } from './dto/add-food-preference.input';
import { UpdateFoodPreferenceInput } from './dto/update-food-preference.input';

@Injectable()
export class FoodPreferencesService {
    constructor(
        @InjectRepository(UserFoodPreference)
        private readonly foodPreferenceRepository: Repository<UserFoodPreference>,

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

    private async findOwnedPreference(
        userId: string,
        id: string,
    ): Promise<UserFoodPreference> {
        const preference = await this.foodPreferenceRepository.findOne({
            where: {
                id,
                userId,
            },
        });

        if (!preference) {
            throw new NotFoundException('Food preference not found');
        }

        return preference;
    }

    private normalizeValue(value: string): string {
        const normalizedValue = value.trim().toLowerCase();

        if (!normalizedValue || normalizedValue.length > 150) {
            throw new BadRequestException(
                'Normalized value must contain between 1 and 150 characters',
            );
        }

        return normalizedValue;
    }

    private async checkDuplicate(
        userId: string,
        category: FoodPreferenceCategory,
        normalizedValue: string,
        excludeId?: string,
    ): Promise<void> {
        const preferences = await this.foodPreferenceRepository.find({
            where: {
                userId,
                category,
                isActive: true,
            },
        });

        const duplicate = preferences.some(
            (preference) =>
                preference.id !== excludeId &&
                preference.value.trim().toLowerCase() === normalizedValue,
        );

        if (duplicate) {
            throw new ConflictException('Food preference already exists');
        }
    }

    async myFoodPreferences(
        userId: string,
        limit: number,
        offset: number,
    ) {
        await this.checkActiveUser(userId);

        const [items, total] =
            await this.foodPreferenceRepository.findAndCount({
                where: {
                    userId,
                    isActive: true,
                },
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

    async addFoodPreference(
        userId: string,
        input: AddFoodPreferenceInput,
    ): Promise<UserFoodPreference> {
        await this.checkActiveUser(userId);

        const value = input.value.trim();
        const normalizedValue = this.normalizeValue(value);

        await this.checkDuplicate(
            userId,
            input.category,
            normalizedValue,
        );

        const preference = this.foodPreferenceRepository.create({
            userId,
            category: input.category,
            value,
            normalizedValue,
            severity: input.severity ?? null,
            notes: input.notes ?? null,
            isActive: true,
        });

        return this.foodPreferenceRepository.save(preference);
    }

    async updateFoodPreference(
        userId: string,
        input: UpdateFoodPreferenceInput,
    ): Promise<UserFoodPreference> {
        await this.checkActiveUser(userId);

        const preference = await this.findOwnedPreference(
            userId,
            input.id,
        );

        if (!preference.isActive) {
            throw new BadRequestException(
                'Inactive food preference cannot be updated',
            );
        }

        const category = input.category ?? preference.category;

        const value =
            input.value !== undefined
                ? input.value.trim()
                : preference.value;

        const normalizedValue = this.normalizeValue(value);

        await this.checkDuplicate(
            userId,
            category,
            normalizedValue,
            preference.id,
        );

        preference.category = category;
        preference.value = value;
        preference.normalizedValue = normalizedValue;

        if (input.severity !== undefined) {
            preference.severity = input.severity;
        }

        if (input.notes !== undefined) {
            preference.notes = input.notes;
        }

        return this.foodPreferenceRepository.save(preference);
    }

    async removeFoodPreference(
        userId: string,
        id: string,
    ): Promise<UserFoodPreference> {
        await this.checkActiveUser(userId);

        const preference = await this.findOwnedPreference(
            userId,
            id,
        );

        if (!preference.isActive) {
            return preference;
        }

        preference.isActive = false;

        return this.foodPreferenceRepository.save(preference);
    }
}