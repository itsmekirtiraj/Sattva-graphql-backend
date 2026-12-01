
import { Field, ID, InputType, Int } from '@nestjs/graphql';
import {
    IsBoolean,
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
export class UpdateAssessmentQuestionOptionInput {
    @Field(() => ID)
    @IsUUID()
    id!: string;

    @Field(() => String, { nullable: true })
    @ValidateIf((_, value) => value !== undefined)
    @IsString()
    @IsNotEmpty()
    @Matches(/\S/)
    @MaxLength(100)
    optionKey?: string;

    @Field(() => String, { nullable: true })
    @ValidateIf((_, value) => value !== undefined)
    @IsString()
    @IsNotEmpty()
    @Matches(/\S/)
    @MaxLength(200)
    optionLabel?: string;

    @Field(() => Int, { nullable: true })
    @ValidateIf((_, value) => value !== undefined)
    @IsInt()
    @Min(0)
    @Max(2147483647)
    displayOrder?: number;

    @Field(() => Boolean, { nullable: true })
    @ValidateIf((_, value) => value !== undefined)
    @IsBoolean()
    isActive?: boolean;
}
