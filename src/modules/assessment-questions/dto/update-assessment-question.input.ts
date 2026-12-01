
import { Field, ID, InputType } from '@nestjs/graphql';
import {
    IsBoolean,
    IsJSON,
    IsNotEmpty,
    IsOptional,
    IsString,
    IsUUID,
    Matches,
    MaxLength,
    ValidateIf,
} from 'class-validator';

@InputType()
export class UpdateAssessmentQuestionInput {
    @Field(() => ID)
    @IsUUID()
    id!: string;

    @Field(() => String, { nullable: true })
    @ValidateIf((_, value) => value !== undefined)
    @IsString()
    @IsNotEmpty()
    @Matches(/\S/)
    @MaxLength(100)
    questionKey?: string;

    @Field(() => String, { nullable: true })
    @ValidateIf((_, value) => value !== undefined)
    @IsString()
    @IsNotEmpty()
    @Matches(/\S/)
    questionText?: string;

    @Field(() => String, { nullable: true })
    @IsOptional()
    @IsString()
    description?: string | null;

    @Field(() => String, { nullable: true })
    @ValidateIf((_, value) => value !== undefined)
    @IsString()
    @IsNotEmpty()
    @Matches(/\S/)
    @MaxLength(30)
    questionType?: string;

    @Field(() => String, { nullable: true })
    @ValidateIf((_, value) => value !== undefined)
    @IsString()
    @IsNotEmpty()
    @Matches(/\S/)
    @MaxLength(50)
    category?: string;

    @Field(() => Boolean, { nullable: true })
    @ValidateIf((_, value) => value !== undefined)
    @IsBoolean()
    isRequired?: boolean;

    @Field(() => String, { nullable: true })
    @IsOptional()
    @IsString()
    @IsJSON()
    validationRules?: string | null;

    @Field(() => Boolean, { nullable: true })
    @ValidateIf((_, value) => value !== undefined)
    @IsBoolean()
    isActive?: boolean;
}
