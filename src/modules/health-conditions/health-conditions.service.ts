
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
import { HealthCondition } from './entities/health-condition.entity';
import { UserHealthCondition } from './entities/user-health-condition.entity';
import { CreateHealthConditionInput } from './dto/create-health-condition.input';
import { UpdateHealthConditionInput } from './dto/update-health-condition.input';
import { AddUserHealthConditionInput } from './dto/add-user-health-condition.input';
import { UpdateUserHealthConditionInput } from './dto/update-user-health-condition.input';

@Injectable()
export class HealthConditionsService {
    constructor(
        @InjectRepository(HealthCondition)
        private readonly healthConditionRepository: Repository<HealthCondition>,

        @InjectRepository(UserHealthCondition)
        private readonly userHealthConditionRepository: Repository<UserHealthCondition>,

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

    private async findHealthCondition(
        id: string,
    ): Promise<HealthCondition> {
        const condition = await this.healthConditionRepository.findOne({
            where: { id },
        });

        if (!condition) {
            throw new NotFoundException('Health condition not found');
        }

        return condition;
    }

    private async findOwnedCondition(
        userId: string,
        id: string,
    ): Promise<UserHealthCondition> {
        const condition = await this.userHealthConditionRepository.findOne({
            where: { id, userId },
        });

        if (!condition) {
            throw new NotFoundException('User health condition not found');
        }

        return condition;
    }

    private async saveHealthCondition(
        condition: HealthCondition,
    ): Promise<HealthCondition> {
        try {
            return await this.healthConditionRepository.save(condition);
        } catch (error) {
            if (
                error instanceof QueryFailedError &&
                error.driverError?.code === '23505'
            ) {
                throw new ConflictException(
                    'Health condition code already exists',
                );
            }

            throw error;
        }
    }

    async healthConditions(
        userId: string,
        limit: number,
        offset: number,
    ) {
        await this.checkActiveUser(userId);

        const [items, total] =
            await this.healthConditionRepository.findAndCount({
                where: { isActive: true },
                order: { name: 'ASC', id: 'ASC' },
                take: limit,
                skip: offset,
            });

        return {
            items,
            total,
            hasMore: offset + items.length < total,
        };
    }

    async healthCondition(
        userId: string,
        id: string,
    ): Promise<HealthCondition> {
        await this.checkActiveUser(userId);

        const condition = await this.findHealthCondition(id);

        if (!condition.isActive) {
            throw new NotFoundException('Active health condition not found');
        }

        return condition;
    }

    async createHealthCondition(
        userId: string,
        input: CreateHealthConditionInput,
    ): Promise<HealthCondition> {
        await this.checkActiveUser(userId);

        const condition = this.healthConditionRepository.create({
            code: input.code,
            name: input.name,
            category: input.category ?? null,
            description: input.description ?? null,
            isActive: true,
        });

        return this.saveHealthCondition(condition);
    }

    async updateHealthCondition(
        userId: string,
        input: UpdateHealthConditionInput,
    ): Promise<HealthCondition> {
        await this.checkActiveUser(userId);

        const condition = await this.findHealthCondition(input.id);

        if (input.code !== undefined) {
            condition.code = input.code;
        }

        if (input.name !== undefined) {
            condition.name = input.name;
        }

        if (input.category !== undefined) {
            condition.category = input.category;
        }

        if (input.description !== undefined) {
            condition.description = input.description;
        }

        if (input.isActive !== undefined) {
            condition.isActive = input.isActive;
        }

        return this.saveHealthCondition(condition);
    }

    async deleteHealthCondition(
        userId: string,
        id: string,
    ): Promise<HealthCondition> {
        await this.checkActiveUser(userId);

        const condition = await this.findHealthCondition(id);

        if (!condition.isActive) {
            return condition;
        }

        condition.isActive = false;

        return this.saveHealthCondition(condition);
    }

    async myHealthConditions(
        userId: string,
        limit: number,
        offset: number,
    ) {
        await this.checkActiveUser(userId);

        const [items, total] =
            await this.userHealthConditionRepository.findAndCount({
                where: {
                    userId,
                    conditionStatus: 'active',
                },
                order: { createdAt: 'DESC', id: 'DESC' },
                take: limit,
                skip: offset,
            });

        return {
            items,
            total,
            hasMore: offset + items.length < total,
        };
    }

    async myHealthCondition(
        userId: string,
        id: string,
    ): Promise<UserHealthCondition> {
        await this.checkActiveUser(userId);

        return this.findOwnedCondition(userId, id);
    }

    async addUserHealthCondition(
        userId: string,
        input: AddUserHealthConditionInput,
    ): Promise<UserHealthCondition> {
        await this.checkActiveUser(userId);

        const healthCondition = await this.findHealthCondition(
            input.healthConditionId,
        );

        if (!healthCondition.isActive) {
            throw new NotFoundException('Active health condition not found');
        }

        const existing =
            await this.userHealthConditionRepository.findOne({
                where: {
                    userId,
                    healthConditionId: input.healthConditionId,
                },
            });

        if (existing) {
            throw new ConflictException(
                'User health condition already exists',
            );
        }

        const condition = this.userHealthConditionRepository.create({
            userId,
            healthConditionId: input.healthConditionId,
            diagnosisStatus: 'self_reported',
            conditionStatus: 'active',
            diagnosedAt: input.diagnosedAt ?? null,
            notes: input.notes ?? null,
            recordedByUserId: userId,
            reportedAt: new Date(),
        });

        try {
            return await this.userHealthConditionRepository.save(condition);
        } catch (error) {
            if (
                error instanceof QueryFailedError &&
                error.driverError?.code === '23505'
            ) {
                throw new ConflictException(
                    'User health condition already exists',
                );
            }

            throw error;
        }
    }

    async updateUserHealthCondition(
        userId: string,
        input: UpdateUserHealthConditionInput,
    ): Promise<UserHealthCondition> {
        await this.checkActiveUser(userId);

        const condition = await this.findOwnedCondition(
            userId,
            input.id,
        );

        if (condition.conditionStatus !== 'active') {
            throw new ConflictException('User health condition is not active');
        }

        if (input.diagnosedAt !== undefined) {
            condition.diagnosedAt = input.diagnosedAt;
        }

        if (input.notes !== undefined) {
            condition.notes = input.notes;
        }

        return this.userHealthConditionRepository.save(condition);
    }

    async removeUserHealthCondition(
        userId: string,
        id: string,
    ): Promise<UserHealthCondition> {
        await this.checkActiveUser(userId);

        const condition = await this.findOwnedCondition(userId, id);

        if (condition.conditionStatus === 'inactive') {
            return condition;
        }

        condition.conditionStatus = 'inactive';

        return this.userHealthConditionRepository.save(condition);
    }
}
