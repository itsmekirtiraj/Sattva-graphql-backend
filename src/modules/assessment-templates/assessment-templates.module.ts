import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';

import { User } from '../users/entities/user.entity';
import { AssessmentQuestion } from '../assessment-questions/entities/assessment-question.entity';

import { AssessmentTemplate } from './entities/assessment-template.entity';
import { AssessmentTemplateQuestion } from './entities/assessment-template-question.entity';

import { AssessmentTemplatesService } from './assessment-templates.service';

import {
    AssessmentTemplatesResolver,
    AssessmentTemplateQuestionsResolver,
} from './assessment-templates.resolver';

@Module({
    imports: [
        TypeOrmModule.forFeature([
            AssessmentTemplate,
            AssessmentTemplateQuestion,
            AssessmentQuestion,
            User,
        ]),
    ],
    providers: [
        AssessmentTemplatesService,
        AssessmentTemplatesResolver,
        AssessmentTemplateQuestionsResolver,
    ],
})
export class AssessmentTemplatesModule { }