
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

import { AssessmentQuestionsService } from './assessment-questions.service';

import { AssessmentQuestion } from './entities/assessment-question.entity';
import { AssessmentQuestionOption } from './entities/assessment-question-option.entity';

import { CreateAssessmentQuestionInput } from './dto/create-assessment-question.input';
import { UpdateAssessmentQuestionInput } from './dto/update-assessment-question.input';
import { CreateAssessmentQuestionOptionInput } from './dto/create-assessment-question-option.input';
import { UpdateAssessmentQuestionOptionInput } from './dto/update-assessment-question-option.input';

@ObjectType()
class PaginatedAssessmentQuestions extends Paginated(
    AssessmentQuestion,
) { }

@Resolver(() => AssessmentQuestion)
export class AssessmentQuestionsResolver {
    constructor(
        private readonly assessmentQuestionsService: AssessmentQuestionsService,
    ) { }

    // API 1: List assessment questions
    @Query(() => PaginatedAssessmentQuestions)
    assessmentQuestions(
        @CurrentUser() user: AuthenticatedUser,
        @Args() pagination: PaginationArgs,
    ) {
        return this.assessmentQuestionsService.assessmentQuestions(
            user.id,
            pagination.limit,
            pagination.offset,
        );
    }

    // API 2: Get a single assessment question
    @Query(() => AssessmentQuestion)
    assessmentQuestion(
        @CurrentUser() user: AuthenticatedUser,
        @Args('id', { type: () => ID }, ParseUUIDPipe)
        id: string,
    ): Promise<AssessmentQuestion> {
        return this.assessmentQuestionsService.assessmentQuestion(
            user.id,
            id,
        );
    }

    // API 3: Create an assessment question
    @Mutation(() => AssessmentQuestion)
    @Roles(UserRole.ADMIN, UserRole.DIETITIAN)
    createAssessmentQuestion(
        @CurrentUser() user: AuthenticatedUser,
        @Args('input') input: CreateAssessmentQuestionInput,
    ): Promise<AssessmentQuestion> {
        return this.assessmentQuestionsService.createAssessmentQuestion(
            user.id,
            input,
        );
    }

    // API 4: Update an assessment question
    @Mutation(() => AssessmentQuestion)
    @Roles(UserRole.ADMIN, UserRole.DIETITIAN)
    updateAssessmentQuestion(
        @CurrentUser() user: AuthenticatedUser,
        @Args('input') input: UpdateAssessmentQuestionInput,
    ): Promise<AssessmentQuestion> {
        return this.assessmentQuestionsService.updateAssessmentQuestion(
            user.id,
            input,
        );
    }

    // API 5: Deactivate an assessment question
    @Mutation(() => AssessmentQuestion)
    @Roles(UserRole.ADMIN, UserRole.DIETITIAN)
    deleteAssessmentQuestion(
        @CurrentUser() user: AuthenticatedUser,
        @Args('id', { type: () => ID }, ParseUUIDPipe)
        id: string,
    ): Promise<AssessmentQuestion> {
        return this.assessmentQuestionsService.deleteAssessmentQuestion(
            user.id,
            id,
        );
    }

    // API 6: Create an assessment question option
    @Mutation(() => AssessmentQuestionOption)
    @Roles(UserRole.ADMIN, UserRole.DIETITIAN)
    createAssessmentQuestionOption(
        @CurrentUser() user: AuthenticatedUser,
        @Args('input') input: CreateAssessmentQuestionOptionInput,
    ): Promise<AssessmentQuestionOption> {
        return this.assessmentQuestionsService.createAssessmentQuestionOption(
            user.id,
            input,
        );
    }

    // API 7: Update an assessment question option
    @Mutation(() => AssessmentQuestionOption)
    @Roles(UserRole.ADMIN, UserRole.DIETITIAN)
    updateAssessmentQuestionOption(
        @CurrentUser() user: AuthenticatedUser,
        @Args('input') input: UpdateAssessmentQuestionOptionInput,
    ): Promise<AssessmentQuestionOption> {
        return this.assessmentQuestionsService.updateAssessmentQuestionOption(
            user.id,
            input,
        );
    }

    // API 8: Deactivate an assessment question option
    @Mutation(() => AssessmentQuestionOption)
    @Roles(UserRole.ADMIN, UserRole.DIETITIAN)
    deleteAssessmentQuestionOption(
        @CurrentUser() user: AuthenticatedUser,
        @Args('id', { type: () => ID }, ParseUUIDPipe)
        id: string,
    ): Promise<AssessmentQuestionOption> {
        return this.assessmentQuestionsService.deleteAssessmentQuestionOption(
            user.id,
            id,
        );
    }

    @ResolveField(() => String, { nullable: true })
    validationRules(
        @Parent() question: AssessmentQuestion,
    ): string | null {
        if (
            question.validationRules === null ||
            question.validationRules === undefined
        ) {
            return null;
        }

        return JSON.stringify(question.validationRules) ?? null;
    }

    @ResolveField(() => [AssessmentQuestionOption])
    options(
        @Parent() question: AssessmentQuestion,
    ): Promise<AssessmentQuestionOption[]> {
        return this.assessmentQuestionsService.getQuestionOptions(
            question.id,
        );
    }
}
