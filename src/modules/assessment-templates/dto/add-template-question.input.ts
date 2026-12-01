import { Field, ID, InputType, Int } from '@nestjs/graphql';
import {
    IsBoolean,
    IsInt,
    IsJSON,
    IsOptional,
    IsString,
    IsUUID,
    Max,
    MaxLength,
    Min,
    ValidateIf,
} from 'class-validator';

@InputType()
export class AddTemplateQuestionInput {
    @Field(() => ID)
    @IsUUID()
    templateId!: string;

    @Field(() => ID)
    @IsUUID()
    questionId!: string;

    @Field(() => Int, { nullable: true })
    @ValidateIf((_, value) => value !== undefined)
    @IsInt()
    @Min(0)
    @Max(2147483647)
    displayOrder?: number;

    @Field(() => Boolean, { nullable: true })
    @IsOptional()
    @IsBoolean()
    isRequired?: boolean | null;

    @Field(() => String, { nullable: true })
    @IsOptional()
    @IsString()
    @MaxLength(100)
    sectionKey?: string | null;

    @Field(() => String, { nullable: true })
    @IsOptional()
    @IsString()
    @IsJSON()
    conditionalRules?: string | null;
}