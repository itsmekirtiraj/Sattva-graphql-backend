
import {
    BadRequestException,
    ConflictException,
    ForbiddenException,
    Injectable,
    NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { QueryFailedError, Repository } from 'typeorm';

import { User } from '../users/entities/user.entity';
import { AccountStatus } from '../users/enums/account-status.enum';

import { AssessmentQuestion } from './entities/assessment-question.entity';
import { AssessmentQuestionOption } from './entities/assessment-question-option.entity';

import { CreateAssessmentQuestionInput } from './dto/create-assessment-question.input';
import { UpdateAssessmentQuestionInput } from './dto/update-assessment-question.input';
import { CreateAssessmentQuestionOptionInput } from './dto/create-assessment-question-option.input';
import { UpdateAssessmentQuestionOptionInput } from './dto/update-assessment-question-option.input';

@Injectable()
export class AssessmentQuestionsService {
    constructor(
        @InjectRepository(AssessmentQuestion)
        private readonly questionRepository: Repository<AssessmentQuestion>,

        @InjectRepository(AssessmentQuestionOption)
        private readonly optionRepository: Repository<AssessmentQuestionOption>,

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

    private async findQuestion(
        id: string,
    ): Promise<AssessmentQuestion> {
        const question = await this.questionRepository.findOne({
            where: { id },
        });

        if (!question) {
            throw new NotFoundException('Assessment question not found');
        }

        return question;
    }

    private async findOption(
        id: string,
    ): Promise<AssessmentQuestionOption> {
        const option = await this.optionRepository.findOne({
            where: { id },
        });

        if (!option) {
            throw new NotFoundException('Assessment question option not found');
        }

        return option;
    }

    private parseValidationRules(
        value: string | null,
    ): unknown {
        if (value === null) {
            return null;
        }

        try {
            return JSON.parse(value);
        } catch {
            throw new BadRequestException(
                'Validation rules must contain valid JSON',
            );
        }
    }

    private async saveQuestion(
        question: AssessmentQuestion,
    ): Promise<AssessmentQuestion> {
        try {
            return await this.questionRepository.save(question);
        } catch (error) {
            if (
                error instanceof QueryFailedError &&
                error.driverError?.code === '23505'
            ) {
                throw new ConflictException(
                    'Assessment question key already exists',
                );
            }

            throw error;
        }
    }

    private async saveOption(
        option: AssessmentQuestionOption,
    ): Promise<AssessmentQuestionOption> {
        try {
            return await this.optionRepository.save(option);
        } catch (error) {
            if (
                error instanceof QueryFailedError &&
                error.driverError?.code === '23505'
            ) {
                throw new ConflictException(
                    'Option key already exists for this question',
                );
            }

            throw error;
        }
    }

    // API 1: List assessment questions
    async assessmentQuestions(
        userId: string,
        limit: number,
        offset: number,
    ) {
        await this.checkActiveUser(userId);

        const [items, total] =
            await this.questionRepository.findAndCount({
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

    // API 2: Get a single assessment question
    async assessmentQuestion(
        userId: string,
        id: string,
    ): Promise<AssessmentQuestion> {
        await this.checkActiveUser(userId);

        return this.findQuestion(id);
    }

    // API 3: Create an assessment question
    async createAssessmentQuestion(
        userId: string,
        input: CreateAssessmentQuestionInput,
    ): Promise<AssessmentQuestion> {
        await this.checkActiveUser(userId);

        const question = this.questionRepository.create({
            questionKey: input.questionKey.trim(),
            questionText: input.questionText.trim(),
            description: input.description ?? null,
            questionType: input.questionType.trim(),
            category: input.category.trim(),
            isRequired: input.isRequired ?? false,
            validationRules: this.parseValidationRules(
                input.validationRules ?? null,
            ),
            isActive: true,
        });

        return this.saveQuestion(question);
    }

    // API 4: Update an assessment question
    async updateAssessmentQuestion(
        userId: string,
        input: UpdateAssessmentQuestionInput,
    ): Promise<AssessmentQuestion> {
        await this.checkActiveUser(userId);

        const question = await this.findQuestion(input.id);

        if (input.questionKey !== undefined) {
            question.questionKey = input.questionKey.trim();
        }

        if (input.questionText !== undefined) {
            question.questionText = input.questionText.trim();
        }

        if (input.description !== undefined) {
            question.description = input.description;
        }

        if (input.questionType !== undefined) {
            question.questionType = input.questionType.trim();
        }

        if (input.category !== undefined) {
            question.category = input.category.trim();
        }

        if (input.isRequired !== undefined) {
            question.isRequired = input.isRequired;
        }

        if (input.validationRules !== undefined) {
            question.validationRules = this.parseValidationRules(
                input.validationRules,
            );
        }

        if (input.isActive !== undefined) {
            question.isActive = input.isActive;
        }

        return this.saveQuestion(question);
    }

    // API 5: Deactivate an assessment question
    async deleteAssessmentQuestion(
        userId: string,
        id: string,
    ): Promise<AssessmentQuestion> {
        await this.checkActiveUser(userId);

        const question = await this.findQuestion(id);

        if (!question.isActive) {
            return question;
        }

        question.isActive = false;

        return this.saveQuestion(question);
    }

    // API 6: Create an assessment question option
    async createAssessmentQuestionOption(
        userId: string,
        input: CreateAssessmentQuestionOptionInput,
    ): Promise<AssessmentQuestionOption> {
        await this.checkActiveUser(userId);

        const question = await this.findQuestion(input.questionId);

        if (!question.isActive) {
            throw new BadRequestException(
                'Cannot add options to an inactive question',
            );
        }

        const option = this.optionRepository.create({
            questionId: input.questionId,
            optionKey: input.optionKey.trim(),
            optionLabel: input.optionLabel.trim(),
            displayOrder: input.displayOrder ?? 0,
            isActive: true,
        });

        return this.saveOption(option);
    }

    // API 7: Update an assessment question option
    async updateAssessmentQuestionOption(
        userId: string,
        input: UpdateAssessmentQuestionOptionInput,
    ): Promise<AssessmentQuestionOption> {
        await this.checkActiveUser(userId);

        const option = await this.findOption(input.id);

        const question = await this.findQuestion(option.questionId);

        if (!question.isActive) {
            throw new BadRequestException(
                'Cannot update options of an inactive question',
            );
        }

        if (input.optionKey !== undefined) {
            option.optionKey = input.optionKey.trim();
        }

        if (input.optionLabel !== undefined) {
            option.optionLabel = input.optionLabel.trim();
        }

        if (input.displayOrder !== undefined) {
            option.displayOrder = input.displayOrder;
        }

        if (input.isActive !== undefined) {
            option.isActive = input.isActive;
        }

        return this.saveOption(option);
    }

    // API 8: Deactivate an assessment question option
    async deleteAssessmentQuestionOption(
        userId: string,
        id: string,
    ): Promise<AssessmentQuestionOption> {
        await this.checkActiveUser(userId);

        const option = await this.findOption(id);

        if (!option.isActive) {
            return option;
        }

        option.isActive = false;

        return this.saveOption(option);
    }

    // Retrieve options belonging to a question
    async getQuestionOptions(
        questionId: string,
    ): Promise<AssessmentQuestionOption[]> {
        return this.optionRepository.find({
            where: { questionId },
            order: {
                displayOrder: 'ASC',
                id: 'ASC',
            },
        });
    }
}
