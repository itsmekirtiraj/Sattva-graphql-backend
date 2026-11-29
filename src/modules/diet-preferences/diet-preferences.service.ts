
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
import { UserDietPreference } from './entities/user-diet-preference.entity';
import { DietType } from './enums/diet-type.enum';
import { SetDietPreferenceInput } from './dto/set-diet-preference.input';

@Injectable()
export class DietPreferencesService {
    constructor(
        @InjectRepository(UserDietPreference)
        private readonly dietPreferenceRepository: Repository<UserDietPreference>,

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
            throw new ForbiddenException('Active user account required');
        }
    }

    private async findOwnedPreference(
        userId: string,
        id: string,
    ): Promise<UserDietPreference> {
        const preference = await this.dietPreferenceRepository.findOne({
            where: {
                id,
                userId,
            },
        });

        if (!preference) {
            throw new NotFoundException('Diet preference not found');
        }

        return preference;
    }

    async myDietPreferences(
        userId: string,
        limit: number,
        offset: number,
    ) {
        await this.checkActiveUser(userId);

        const [items, total] =
            await this.dietPreferenceRepository.findAndCount({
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

    async setDietPreference(
        userId: string,
        input: SetDietPreferenceInput,
    ): Promise<UserDietPreference> {
        await this.checkActiveUser(userId);

        let preference: UserDietPreference;

        if (input.id) {
            preference = await this.findOwnedPreference(
                userId,
                input.id,
            );

            if (!preference.isActive) {
                throw new BadRequestException(
                    'Cannot update an inactive diet preference',
                );
            }
        } else {
            preference = this.dietPreferenceRepository.create({
                userId,
                isActive: true,
                otherDescription: null,
                notes: null,
            });
        }

        const existingPreference =
            await this.dietPreferenceRepository.findOne({
                where: {
                    userId,
                    dietType: input.dietType,
                    isActive: true,
                },
            });

        if (
            existingPreference &&
            existingPreference.id !== preference.id
        ) {
            throw new ConflictException(
                'An active preference for this diet type already exists',
            );
        }

        const otherDescription =
            input.otherDescription !== undefined
                ? input.otherDescription?.trim() ?? null
                : preference.otherDescription;

        if (
            input.dietType === DietType.OTHER &&
            !otherDescription
        ) {
            throw new BadRequestException(
                'Other description is required for diet type OTHER',
            );
        }

        preference.dietType = input.dietType;

        preference.otherDescription =
            input.dietType === DietType.OTHER
                ? otherDescription
                : null;

        if (input.notes !== undefined) {
            preference.notes = input.notes;
        }

        return this.dietPreferenceRepository.save(preference);
    }

    async deactivateDietPreference(
        userId: string,
        id: string,
    ): Promise<UserDietPreference> {
        await this.checkActiveUser(userId);

        const preference = await this.findOwnedPreference(
            userId,
            id,
        );

        if (!preference.isActive) {
            return preference;
        }

        preference.isActive = false;

        return this.dietPreferenceRepository.save(preference);
    }
}
