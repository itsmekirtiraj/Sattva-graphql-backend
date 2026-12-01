
import { Field, Float, ID, InputType } from '@nestjs/graphql';
import {
    IsBoolean,
    IsDateString,
    IsJSON,
    IsNumber,
    IsOptional,
    IsString,
    IsUUID,
    Matches,
    Max,
    Min,
} from 'class-validator';

@InputType()
export class AssessmentAnswerInput {
    @Field(() => ID)
    @IsUUID()
    questionId!: string;

    @Field(() => String, { nullable: true })
    @IsOptional()
    @IsString()
    @Matches(/\S/)
    answerText?: string | null;

    @Field(() => Float, { nullable: true })
    @IsOptional()
    @IsNumber({ maxDecimalPlaces: 3 })
    @Min(-999999999.999)
    @Max(999999999.999)
    answerNumber?: number | null;

    @Field(() => Boolean, { nullable: true })
    @IsOptional()
    @IsBoolean()
    answerBoolean?: boolean | null;

    @Field(() => String, { nullable: true })
    @IsOptional()
    @IsDateString({ strict: true })
    @Matches(/^\d{4}-\d{2}-\d{2}$/)
    answerDate?: string | null;

    @Field(() => String, { nullable: true })
    @IsOptional()
    @IsString()
    @IsJSON()
    answerJson?: string | null;
}
