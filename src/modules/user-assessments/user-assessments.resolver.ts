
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

import { PaginationArgs } from '../../common/pagination/pagination.args';
import { Paginated } from '../../common/pagination/paginated.type';

import { AssessmentTemplate } from '../assessment-templates/entities/assessment-template.entity';
import { AssessmentTemplateQuestion } from '../assessment-templates/entities/assessment-template-question.entity';
import { AssessmentQuestion } from '../assessment-questions/entities/assessment-question.entity';

import { UserAssessment } from './entities/user-assessment.entity';
import { UserAssessmentAnswer } from './entities/user-assessment-answer.entity';

import { StartAssessmentInput } from './dto/start-assessment.input';
import { SaveAssessmentAnswersInput } from './dto/save-assessment-answers.input';

import { UserAssessmentsService } from './user-assessments.service';

@ObjectType()
class PaginatedUserAssessments extends Paginated(
    UserAssessment,
) { }

@Resolver(() => UserAssessment)
export class UserAssessmentsResolver {
    constructor(
        private readonly userAssessmentsService: UserAssessmentsService,
    ) { }

    @Query(() => PaginatedUserAssessments)
    myAssessments(
        @CurrentUser() user: AuthenticatedUser,
        @Args() pagination: PaginationArgs,
    ) {
        return this.userAssessmentsService.myAssessments(
            user.id,
            pagination.limit,
            pagination.offset,
        );
    }

    @Query(() => UserAssessment)
    myAssessment(
        @CurrentUser() user: AuthenticatedUser,
        @Args('id', { type: () => ID }, ParseUUIDPipe)
        id: string,
    ): Promise<UserAssessment> {
        return this.userAssessmentsService.myAssessment(
            user.id,
            id,
        );
    }

    @Mutation(() => UserAssessment)
    startAssessment(
        @CurrentUser() user: AuthenticatedUser,
        @Args('input') input: StartAssessmentInput,
    ): Promise<UserAssessment> {
        return this.userAssessmentsService.startAssessment(
            user.id,
            input,
        );
    }

    @Mutation(() => UserAssessment)
    saveAssessmentAnswers(
        @CurrentUser() user: AuthenticatedUser,
        @Args('input') input: SaveAssessmentAnswersInput,
    ): Promise<UserAssessment> {
        return this.userAssessmentsService.saveAssessmentAnswers(
            user.id,
            input,
        );
    }

    @Mutation(() => UserAssessment)
    completeAssessment(
        @CurrentUser() user: AuthenticatedUser,
        @Args('id', { type: () => ID }, ParseUUIDPipe)
        id: string,
    ): Promise<UserAssessment> {
        return this.userAssessmentsService.completeAssessment(
            user.id,
            id,
        );
    }

    @ResolveField(() => AssessmentTemplate)
    template(
        @Parent() assessment: UserAssessment,
    ): Promise<AssessmentTemplate> {
        return this.userAssessmentsService.getAssessmentTemplate(
            assessment.templateId,
        );
    }

    @ResolveField(() => [UserAssessmentAnswer])
    answers(
        @Parent() assessment: UserAssessment,
    ): Promise<UserAssessmentAnswer[]> {
        return this.userAssessmentsService.getAssessmentAnswers(
            assessment.id,
        );
    }
}

@Resolver(() => UserAssessmentAnswer)
export class UserAssessmentAnswersResolver {
    @ResolveField(() => String, { nullable: true })
    answerJson(
        @Parent() answer: UserAssessmentAnswer,
    ): string | null {
        if (
            answer.answerJson === null ||
            answer.answerJson === undefined
        ) {
            return null;
        }

        return JSON.stringify(answer.answerJson) ?? null;
    }
}

@Resolver(() => AssessmentTemplateQuestion)
export class UserAssessmentQuestionDetailsResolver {
    constructor(
        private readonly userAssessmentsService: UserAssessmentsService,
    ) { }

    @ResolveField(() => AssessmentQuestion)
    question(
        @Parent() templateQuestion: AssessmentTemplateQuestion,
    ): Promise<AssessmentQuestion> {
        return this.userAssessmentsService.getQuestion(
            templateQuestion.questionId,
        );
    }
}
