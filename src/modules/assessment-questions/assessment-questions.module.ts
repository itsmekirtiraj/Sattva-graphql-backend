
import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';

import { User } from '../users/entities/user.entity';

import { AssessmentQuestion } from './entities/assessment-question.entity';
import { AssessmentQuestionOption } from './entities/assessment-question-option.entity';

import { AssessmentQuestionsService } from './assessment-questions.service';
import { AssessmentQuestionsResolver } from './assessment-questions.resolver';

@Module({
    imports: [
        TypeOrmModule.forFeature([
            AssessmentQuestion,
            AssessmentQuestionOption,
            User,
        ]),
    ],
    providers: [
        AssessmentQuestionsService,
        AssessmentQuestionsResolver,
    ],
})
export class AssessmentQuestionsModule { }
