
import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';

import { User } from '../users/entities/user.entity';

import { AssessmentTemplate } from '../assessment-templates/entities/assessment-template.entity';
import { AssessmentTemplateQuestion } from '../assessment-templates/entities/assessment-template-question.entity';

import { AssessmentQuestion } from '../assessment-questions/entities/assessment-question.entity';
import { AssessmentQuestionOption } from '../assessment-questions/entities/assessment-question-option.entity';

import { UserAssessment } from './entities/user-assessment.entity';
import { UserAssessmentAnswer } from './entities/user-assessment-answer.entity';

import { UserAssessmentsService } from './user-assessments.service';

import {
    UserAssessmentsResolver,
    UserAssessmentAnswersResolver,
    UserAssessmentQuestionDetailsResolver,
} from './user-assessments.resolver';

@Module({
    imports: [
        TypeOrmModule.forFeature([
            UserAssessment,
            UserAssessmentAnswer,
            User,
            AssessmentTemplate,
            AssessmentTemplateQuestion,
            AssessmentQuestion,
            AssessmentQuestionOption,
        ]),
    ],
    providers: [
        UserAssessmentsService,
        UserAssessmentsResolver,
        UserAssessmentAnswersResolver,
        UserAssessmentQuestionDetailsResolver,
    ],
})
export class UserAssessmentsModule { }
