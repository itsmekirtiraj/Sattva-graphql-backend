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
import { AssessmentQuestion } from '../assessment-questions/entities/assessment-question.entity';

import { AssessmentTemplate } from './entities/assessment-template.entity';
import { AssessmentTemplateQuestion } from './entities/assessment-template-question.entity';

import { CreateAssessmentTemplateInput } from './dto/create-assessment-template.input';
import { UpdateAssessmentTemplateInput } from './dto/update-assessment-template.input';
import { AddTemplateQuestionInput } from './dto/add-template-question.input';
import { UpdateTemplateQuestionInput } from './dto/update-template-question.input';

@Injectable()
export class AssessmentTemplatesService {
    constructor(
        @InjectRepository(AssessmentTemplate)
        private readonly templateRepository: Repository<AssessmentTemplate>,

        @InjectRepository(AssessmentTemplateQuestion)
        private readonly templateQuestionRepository: Repository<AssessmentTemplateQuestion>,

        @InjectRepository(AssessmentQuestion)
        private readonly questionRepository: Repository<AssessmentQuestion>,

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
            throw new ForbiddenException('Active account required');
        }
    }

    private async findTemplate(
        id: string,
    ): Promise<AssessmentTemplate> {
        const template = await this.templateRepository.findOne({
            where: { id },
        });

        if (!template) {
            throw new NotFoundException('Assessment template not found');
        }

        return template;
    }

    private async findTemplateQuestion(
        id: string,
    ): Promise<AssessmentTemplateQuestion> {
        const templateQuestion =
            await this.templateQuestionRepository.findOne({
                where: { id },
            });

        if (!templateQuestion) {
            throw new NotFoundException('Template question not found');
        }

        return templateQuestion;
    }

    private async checkTemplateEditable(
        templateId: string,
    ): Promise<void> {
        const records = await this.templateRepository.query(
            `SELECT 1
       FROM user_assessments
       WHERE template_id = $1
       LIMIT 1`,
            [templateId],
        );

        if (records.length > 0) {
            throw new ConflictException(
                'Templates already used in user assessments cannot be modified',
            );
        }
    }

    private parseConditionalRules(
        value: string | null,
    ): unknown {
        if (value === null) {
            return null;
        }

        try {
            return JSON.parse(value);
        } catch {
            throw new BadRequestException(
                'Conditional rules must contain valid JSON',
            );
        }
    }

    private async saveTemplate(
        template: AssessmentTemplate,
    ): Promise<AssessmentTemplate> {
        try {
            return await this.templateRepository.save(template);
        } catch (error) {
            if (
                error instanceof QueryFailedError &&
                error.driverError?.code === '23505'
            ) {
                throw new ConflictException(
                    'Assessment template code and version already exist',
                );
            }

            throw error;
        }
    }

    private async saveTemplateQuestion(
        templateQuestion: AssessmentTemplateQuestion,
    ): Promise<AssessmentTemplateQuestion> {
        try {
            return await this.templateQuestionRepository.save(
                templateQuestion,
            );
        } catch (error) {
            if (
                error instanceof QueryFailedError &&
                error.driverError?.code === '23505'
            ) {
                throw new ConflictException(
                    'Question is already assigned to this template',
                );
            }

            throw error;
        }
    }

    async assessmentTemplates(
        userId: string,
        limit: number,
        offset: number,
    ) {
        await this.checkActiveUser(userId);

        const [items, total] =
            await this.templateRepository.findAndCount({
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

    async assessmentTemplate(
        userId: string,
        id: string,
    ): Promise<AssessmentTemplate> {
        await this.checkActiveUser(userId);

        return this.findTemplate(id);
    }

    async createAssessmentTemplate(
        userId: string,
        input: CreateAssessmentTemplateInput,
    ): Promise<AssessmentTemplate> {
        await this.checkActiveUser(userId);

        const template = this.templateRepository.create({
            code: input.code.trim(),
            name: input.name.trim(),
            description: input.description ?? null,
            version: input.version ?? 1,
            status: 'draft',
        });

        return this.saveTemplate(template);
    }

    async updateAssessmentTemplate(
        userId: string,
        input: UpdateAssessmentTemplateInput,
    ): Promise<AssessmentTemplate> {
        await this.checkActiveUser(userId);

        const template = await this.findTemplate(input.id);

        await this.checkTemplateEditable(template.id);

        if (input.code !== undefined) {
            template.code = input.code.trim();
        }

        if (input.name !== undefined) {
            template.name = input.name.trim();
        }

        if (input.description !== undefined) {
            template.description = input.description;
        }

        if (input.version !== undefined) {
            template.version = input.version;
        }

        if (input.status !== undefined) {
            template.status = input.status.trim();
        }

        return this.saveTemplate(template);
    }

    async addTemplateQuestion(
        userId: string,
        input: AddTemplateQuestionInput,
    ): Promise<AssessmentTemplateQuestion> {
        await this.checkActiveUser(userId);

        const template = await this.findTemplate(input.templateId);

        await this.checkTemplateEditable(template.id);

        const question = await this.questionRepository.findOne({
            where: {
                id: input.questionId,
            },
        });

        if (!question) {
            throw new NotFoundException(
                'Assessment question not found',
            );
        }

        if (!question.isActive) {
            throw new BadRequestException(
                'Inactive questions cannot be added to templates',
            );
        }

        const templateQuestion =
            this.templateQuestionRepository.create({
                templateId: template.id,
                questionId: question.id,
                displayOrder: input.displayOrder ?? 0,
                isRequired: input.isRequired ?? null,
                sectionKey: input.sectionKey ?? null,
                conditionalRules: this.parseConditionalRules(
                    input.conditionalRules ?? null,
                ),
            });

        return this.saveTemplateQuestion(templateQuestion);
    }

    async updateTemplateQuestion(
        userId: string,
        input: UpdateTemplateQuestionInput,
    ): Promise<AssessmentTemplateQuestion> {
        await this.checkActiveUser(userId);

        const templateQuestion =
            await this.findTemplateQuestion(input.id);

        await this.checkTemplateEditable(
            templateQuestion.templateId,
        );

        if (input.displayOrder !== undefined) {
            templateQuestion.displayOrder = input.displayOrder;
        }

        if (input.isRequired !== undefined) {
            templateQuestion.isRequired = input.isRequired;
        }

        if (input.sectionKey !== undefined) {
            templateQuestion.sectionKey = input.sectionKey;
        }

        if (input.conditionalRules !== undefined) {
            templateQuestion.conditionalRules =
                this.parseConditionalRules(input.conditionalRules);
        }

        return this.saveTemplateQuestion(templateQuestion);
    }

    async removeTemplateQuestion(
        userId: string,
        id: string,
    ): Promise<boolean> {
        await this.checkActiveUser(userId);

        const templateQuestion =
            await this.findTemplateQuestion(id);

        await this.checkTemplateEditable(
            templateQuestion.templateId,
        );

        const result =
            await this.templateQuestionRepository.delete({
                id: templateQuestion.id,
            });

        if (!result.affected) {
            throw new NotFoundException(
                'Template question not found',
            );
        }

        return true;
    }

    async getTemplateQuestions(
        templateId: string,
    ): Promise<AssessmentTemplateQuestion[]> {
        return this.templateQuestionRepository.find({
            where: {
                templateId,
            },
            order: {
                displayOrder: 'ASC',
                id: 'ASC',
            },
        });
    }
}