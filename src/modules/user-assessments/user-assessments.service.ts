
import {
    BadRequestException,
    ForbiddenException,
    Injectable,
    NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { DataSource, Repository } from 'typeorm';

import { User } from '../users/entities/user.entity';
import { AccountStatus } from '../users/enums/account-status.enum';

import { AssessmentTemplate } from '../assessment-templates/entities/assessment-template.entity';
import { AssessmentTemplateQuestion } from '../assessment-templates/entities/assessment-template-question.entity';

import { AssessmentQuestion } from '../assessment-questions/entities/assessment-question.entity';
import { AssessmentQuestionOption } from '../assessment-questions/entities/assessment-question-option.entity';

import { UserAssessment } from './entities/user-assessment.entity';
import { UserAssessmentAnswer } from './entities/user-assessment-answer.entity';

import { StartAssessmentInput } from './dto/start-assessment.input';
import { AssessmentAnswerInput } from './dto/assessment-answer.input';
import { SaveAssessmentAnswersInput } from './dto/save-assessment-answers.input';

@Injectable()
export class UserAssessmentsService {
    constructor(
        @InjectRepository(UserAssessment)
        private readonly assessmentRepository: Repository<UserAssessment>,

        @InjectRepository(UserAssessmentAnswer)
        private readonly answerRepository: Repository<UserAssessmentAnswer>,

        @InjectRepository(User)
        private readonly userRepository: Repository<User>,

        @InjectRepository(AssessmentTemplate)
        private readonly templateRepository: Repository<AssessmentTemplate>,

        @InjectRepository(AssessmentTemplateQuestion)
        private readonly templateQuestionRepository: Repository<AssessmentTemplateQuestion>,

        @InjectRepository(AssessmentQuestion)
        private readonly questionRepository: Repository<AssessmentQuestion>,

        @InjectRepository(AssessmentQuestionOption)
        private readonly optionRepository: Repository<AssessmentQuestionOption>,

        private readonly dataSource: DataSource,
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

    private async findOwnedAssessment(
        userId: string,
        assessmentId: string,
    ): Promise<UserAssessment> {
        const assessment = await this.assessmentRepository.findOne({
            where: {
                id: assessmentId,
                userId,
            },
        });

        if (!assessment) {
            throw new NotFoundException('Assessment not found');
        }

        return assessment;
    }

    private checkInProgress(assessment: UserAssessment): void {
        if (assessment.status !== 'in_progress') {
            throw new BadRequestException(
                'Only in-progress assessments can be modified',
            );
        }
    }

    private parseAnswerJson(value: string): unknown {
        try {
            const parsed: unknown = JSON.parse(value);

            if (parsed === null) {
                throw new BadRequestException(
                    'JSON answer cannot be null',
                );
            }

            return parsed;
        } catch {
            throw new BadRequestException('Invalid JSON answer');
        }
    }

    private validateAnswer(input: AssessmentAnswerInput): void {
        const values = [
            input.answerText,
            input.answerNumber,
            input.answerBoolean,
            input.answerDate,
            input.answerJson,
        ];

        const providedValues = values.filter(
            (value) => value !== undefined && value !== null,
        );

        if (providedValues.length !== 1) {
            throw new BadRequestException(
                'Exactly one answer type must be provided per question',
            );
        }

        if (
            input.answerText !== undefined &&
            input.answerText !== null &&
            input.answerText.trim().length === 0
        ) {
            throw new BadRequestException(
                'Text answer cannot be empty',
            );
        }
    }

    private hasAnswer(answer: UserAssessmentAnswer): boolean {
        return (
            (answer.answerText !== null &&
                answer.answerText.trim().length > 0) ||
            answer.answerNumber !== null ||
            answer.answerBoolean !== null ||
            answer.answerDate !== null ||
            (answer.answerJson !== null &&
                answer.answerJson !== undefined)
        );
    }

    async myAssessments(
        userId: string,
        limit: number,
        offset: number,
    ) {
        await this.checkActiveUser(userId);

        const [items, total] =
            await this.assessmentRepository.findAndCount({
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

    async myAssessment(
        userId: string,
        id: string,
    ): Promise<UserAssessment> {
        await this.checkActiveUser(userId);

        return this.findOwnedAssessment(userId, id);
    }

    async startAssessment(
        userId: string,
        input: StartAssessmentInput,
    ): Promise<UserAssessment> {
        await this.checkActiveUser(userId);

        return this.dataSource.transaction(async (manager) => {
            const user = await manager.findOne(User, {
                where: {
                    id: userId,
                    status: AccountStatus.ACTIVE,
                },
                lock: {
                    mode: 'pessimistic_write',
                },
            });

            if (!user) {
                throw new ForbiddenException(
                    'Active user account required',
                );
            }

            const template = await manager.findOne(
                AssessmentTemplate,
                {
                    where: { id: input.templateId },
                    lock: {
                        mode: 'pessimistic_read',
                    },
                },
            );

            if (!template) {
                throw new NotFoundException(
                    'Assessment template not found',
                );
            }

            if (template.status !== 'published') {
                throw new BadRequestException(
                    'Only published templates can be started',
                );
            }

            const existingAssessment = await manager.findOne(
                UserAssessment,
                {
                    where: {
                        userId,
                        templateId: input.templateId,
                        status: 'in_progress',
                    },
                    order: {
                        createdAt: 'DESC',
                        id: 'DESC',
                    },
                },
            );

            if (existingAssessment) {
                return existingAssessment;
            }

            const assessment = manager.create(UserAssessment, {
                userId,
                templateId: input.templateId,
                status: 'in_progress',
                startedAt: new Date(),
                completedAt: null,
            });

            return manager.save(UserAssessment, assessment);
        });
    }

    async saveAssessmentAnswers(
        userId: string,
        input: SaveAssessmentAnswersInput,
    ): Promise<UserAssessment> {
        await this.checkActiveUser(userId);

        if (input.answers.length === 0) {
            throw new BadRequestException(
                'At least one answer is required',
            );
        }

        const questionIds = new Set<string>();

        for (const answer of input.answers) {
            if (questionIds.has(answer.questionId)) {
                throw new BadRequestException(
                    'Duplicate question IDs are not allowed',
                );
            }

            questionIds.add(answer.questionId);
            this.validateAnswer(answer);
        }

        return this.dataSource.transaction(async (manager) => {
            const assessment = await manager.findOne(
                UserAssessment,
                {
                    where: {
                        id: input.assessmentId,
                        userId,
                    },
                    lock: {
                        mode: 'pessimistic_write',
                    },
                },
            );

            if (!assessment) {
                throw new NotFoundException('Assessment not found');
            }

            this.checkInProgress(assessment);

            const templateQuestions = await manager.find(
                AssessmentTemplateQuestion,
                {
                    where: {
                        templateId: assessment.templateId,
                    },
                },
            );

            const allowedQuestionIds = new Set(
                templateQuestions.map(
                    (templateQuestion) => templateQuestion.questionId,
                ),
            );

            for (const inputAnswer of input.answers) {
                if (!allowedQuestionIds.has(inputAnswer.questionId)) {
                    throw new BadRequestException(
                        `Question ${inputAnswer.questionId} does not belong to this assessment template`,
                    );
                }

                let answer = await manager.findOne(
                    UserAssessmentAnswer,
                    {
                        where: {
                            assessmentId: assessment.id,
                            questionId: inputAnswer.questionId,
                        },
                    },
                );

                if (!answer) {
                    answer = manager.create(UserAssessmentAnswer, {
                        assessmentId: assessment.id,
                        questionId: inputAnswer.questionId,
                    });
                }

                answer.answerText =
                    inputAnswer.answerText?.trim() ?? null;

                answer.answerNumber =
                    inputAnswer.answerNumber ?? null;

                answer.answerBoolean =
                    inputAnswer.answerBoolean ?? null;

                answer.answerDate =
                    inputAnswer.answerDate ?? null;

                answer.answerJson =
                    inputAnswer.answerJson !== undefined &&
                        inputAnswer.answerJson !== null
                        ? this.parseAnswerJson(inputAnswer.answerJson)
                        : null;

                await manager.save(UserAssessmentAnswer, answer);
            }

            assessment.updatedAt = new Date();

            return manager.save(UserAssessment, assessment);
        });
    }

    async completeAssessment(
        userId: string,
        assessmentId: string,
    ): Promise<UserAssessment> {
        await this.checkActiveUser(userId);

        return this.dataSource.transaction(async (manager) => {
            const assessment = await manager.findOne(
                UserAssessment,
                {
                    where: {
                        id: assessmentId,
                        userId,
                    },
                    lock: {
                        mode: 'pessimistic_write',
                    },
                },
            );

            if (!assessment) {
                throw new NotFoundException('Assessment not found');
            }

            this.checkInProgress(assessment);

            const templateQuestions = await manager.find(
                AssessmentTemplateQuestion,
                {
                    where: {
                        templateId: assessment.templateId,
                    },
                    relations: {
                        question: true,
                    },
                },
            );

            const answers = await manager.find(
                UserAssessmentAnswer,
                {
                    where: {
                        assessmentId: assessment.id,
                    },
                },
            );

            const answersByQuestion = new Map(
                answers.map((answer) => [answer.questionId, answer]),
            );

            for (const templateQuestion of templateQuestions) {
                const isRequired =
                    templateQuestion.isRequired ??
                    templateQuestion.question.isRequired;

                if (!isRequired) {
                    continue;
                }

                const answer = answersByQuestion.get(
                    templateQuestion.questionId,
                );

                if (!answer || !this.hasAnswer(answer)) {
                    throw new BadRequestException(
                        `Required question ${templateQuestion.questionId} has not been answered`,
                    );
                }
            }

            assessment.status = 'completed';
            assessment.completedAt = new Date();

            return manager.save(UserAssessment, assessment);
        });
    }

    async getAssessmentTemplate(
        templateId: string,
    ): Promise<AssessmentTemplate> {
        const template = await this.templateRepository.findOne({
            where: { id: templateId },
        });

        if (!template) {
            throw new NotFoundException(
                'Assessment template not found',
            );
        }

        return template;
    }

    async getAssessmentAnswers(
        assessmentId: string,
    ): Promise<UserAssessmentAnswer[]> {
        return this.answerRepository.find({
            where: { assessmentId },
            order: {
                createdAt: 'ASC',
                id: 'ASC',
            },
        });
    }

    async getTemplateQuestions(
        templateId: string,
    ): Promise<AssessmentTemplateQuestion[]> {
        return this.templateQuestionRepository.find({
            where: { templateId },
            order: {
                displayOrder: 'ASC',
                id: 'ASC',
            },
        });
    }

    async getQuestion(
        questionId: string,
    ): Promise<AssessmentQuestion> {
        const question = await this.questionRepository.findOne({
            where: { id: questionId },
        });

        if (!question) {
            throw new NotFoundException(
                'Assessment question not found',
            );
        }

        return question;
    }

    async getQuestionOptions(
        questionId: string,
    ): Promise<AssessmentQuestionOption[]> {
        return this.optionRepository.find({
            where: {
                questionId,
                isActive: true,
            },
            order: {
                displayOrder: 'ASC',
                id: 'ASC',
            },
        });
    }
}
