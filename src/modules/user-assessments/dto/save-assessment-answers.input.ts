
import { Field, ID, InputType } from '@nestjs/graphql';
import {
    ArrayNotEmpty,
    IsArray,
    IsUUID,
    ValidateNested,
} from 'class-validator';
import { Type } from 'class-transformer';
import { AssessmentAnswerInput } from './assessment-answer.input';

@InputType()
export class SaveAssessmentAnswersInput {
    @Field(() => ID)
    @IsUUID()
    assessmentId!: string;

    @Field(() => [AssessmentAnswerInput])
    @IsArray()
    @ArrayNotEmpty()
    @ValidateNested({ each: true })
    @Type(() => AssessmentAnswerInput)
    answers!: AssessmentAnswerInput[];
}
