import { ParseUUIDPipe } from '@nestjs/common';
import {
    Args,
    ID,
    Mutation,
    ObjectType,
    Parent,
    Query,
    ResolveField,
    Resolver,
} from '@nestjs/graphql';

import {
    CurrentUser,
    AuthenticatedUser,
} from '../../common/decorators/current-user.decorator';

import {
    Roles,
    UserRole,
} from '../../common/decorators/roles.decorator';

import { PaginationArgs } from '../../common/pagination/pagination.args';
import { Paginated } from '../../common/pagination/paginated.type';

import { AssessmentTemplatesService } from './assessment-templates.service';

import { AssessmentTemplate } from './entities/assessment-template.entity';
import { AssessmentTemplateQuestion } from './entities/assessment-template-question.entity';

import { CreateAssessmentTemplateInput } from './dto/create-assessment-template.input';
import { UpdateAssessmentTemplateInput } from './dto/update-assessment-template.input';
import { AddTemplateQuestionInput } from './dto/add-template-question.input';
import { UpdateTemplateQuestionInput } from './dto/update-template-question.input';

@ObjectType()
class PaginatedAssessmentTemplates extends Paginated(
    AssessmentTemplate,
) { }

@Resolver(() => AssessmentTemplate)
export class AssessmentTemplatesResolver {
    constructor(
        private readonly assessmentTemplatesService: AssessmentTemplatesService,
    ) { }

    @Query(() => PaginatedAssessmentTemplates)
    async assessmentTemplates(
        @CurrentUser() user: AuthenticatedUser,
        @Args() pagination: PaginationArgs,
    ) {
        return this.assessmentTemplatesService.assessmentTemplates(
            user.id,
            pagination.limit,
            pagination.offset,
        );
    }

    @Query(() => AssessmentTemplate)
    async assessmentTemplate(
        @CurrentUser() user: AuthenticatedUser,
        @Args('id', { type: () => ID }, ParseUUIDPipe)
        id: string,
    ): Promise<AssessmentTemplate> {
        return this.assessmentTemplatesService.assessmentTemplate(
            user.id,
            id,
        );
    }

    @Roles(UserRole.ADMIN, UserRole.DIETITIAN)
    @Mutation(() => AssessmentTemplate)
    async createAssessmentTemplate(
        @CurrentUser() user: AuthenticatedUser,
        @Args('input') input: CreateAssessmentTemplateInput,
    ): Promise<AssessmentTemplate> {
        return this.assessmentTemplatesService.createAssessmentTemplate(
            user.id,
            input,
        );
    }

    @Roles(UserRole.ADMIN, UserRole.DIETITIAN)
    @Mutation(() => AssessmentTemplate)
    async updateAssessmentTemplate(
        @CurrentUser() user: AuthenticatedUser,
        @Args('input') input: UpdateAssessmentTemplateInput,
    ): Promise<AssessmentTemplate> {
        return this.assessmentTemplatesService.updateAssessmentTemplate(
            user.id,
            input,
        );
    }

    @Roles(UserRole.ADMIN, UserRole.DIETITIAN)
    @Mutation(() => AssessmentTemplateQuestion)
    async addTemplateQuestion(
        @CurrentUser() user: AuthenticatedUser,
        @Args('input') input: AddTemplateQuestionInput,
    ): Promise<AssessmentTemplateQuestion> {
        return this.assessmentTemplatesService.addTemplateQuestion(
            user.id,
            input,
        );
    }

    @Roles(UserRole.ADMIN, UserRole.DIETITIAN)
    @Mutation(() => AssessmentTemplateQuestion)
    async updateTemplateQuestion(
        @CurrentUser() user: AuthenticatedUser,
        @Args('input') input: UpdateTemplateQuestionInput,
    ): Promise<AssessmentTemplateQuestion> {
        return this.assessmentTemplatesService.updateTemplateQuestion(
            user.id,
            input,
        );
    }

    @Roles(UserRole.ADMIN, UserRole.DIETITIAN)
    @Mutation(() => Boolean)
    async removeTemplateQuestion(
        @CurrentUser() user: AuthenticatedUser,
        @Args('id', { type: () => ID }, ParseUUIDPipe)
        id: string,
    ): Promise<boolean> {
        return this.assessmentTemplatesService.removeTemplateQuestion(
            user.id,
            id,
        );
    }

    @ResolveField(() => [AssessmentTemplateQuestion])
    async questions(
        @Parent() template: AssessmentTemplate,
    ): Promise<AssessmentTemplateQuestion[]> {
        return this.assessmentTemplatesService.getTemplateQuestions(
            template.id,
        );
    }
}

@Resolver(() => AssessmentTemplateQuestion)
export class AssessmentTemplateQuestionsResolver {
    @ResolveField(() => String, { nullable: true })
    conditionalRules(
        @Parent() templateQuestion: AssessmentTemplateQuestion,
    ): string | null {
        if (
            templateQuestion.conditionalRules === null ||
            templateQuestion.conditionalRules === undefined
        ) {
            return null;
        }

        return JSON.stringify(
            templateQuestion.conditionalRules,
        ) ?? null;
    }
}