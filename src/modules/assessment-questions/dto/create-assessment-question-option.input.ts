
import { Field, ID, InputType, Int } from '@nestjs/graphql';
import {
    IsInt,
    IsNotEmpty,
    IsString,
    IsUUID,
    Matches,
    Max,
    MaxLength,
    Min,
    ValidateIf,
} from 'class-validator';

@InputType()
export class CreateAssessmentQuestionOptionInput {
    @Field(() => ID)
    @IsUUID()
    questionId!: string;

    @Field()
    @IsString()
    @IsNotEmpty()
    @Matches(/\S/)
    @MaxLength(100)
    optionKey!: string;

    @Field()
    @IsString()
    @IsNotEmpty()
    @Matches(/\S/)
    @MaxLength(200)
    optionLabel!: string;

    @Field(() => Int, { nullable: true })
    @ValidateIf((_, value) => value !== undefined)
    @IsInt()
    @Min(0)
    @Max(2147483647)
    displayOrder?: number;
}
