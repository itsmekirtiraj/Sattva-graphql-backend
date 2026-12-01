import { Field, InputType, Int } from '@nestjs/graphql';
import {
    IsInt,
    IsNotEmpty,
    IsOptional,
    IsString,
    Matches,
    Max,
    MaxLength,
    Min,
    ValidateIf,
} from 'class-validator';

@InputType()
export class CreateAssessmentTemplateInput {
    @Field()
    @IsString()
    @IsNotEmpty()
    @Matches(/\S/)
    @MaxLength(60)
    code!: string;

    @Field()
    @IsString()
    @IsNotEmpty()
    @Matches(/\S/)
    @MaxLength(150)
    name!: string;

    @Field(() => String, { nullable: true })
    @IsOptional()
    @IsString()
    description?: string | null;

    @Field(() => Int, { nullable: true })
    @ValidateIf((_, value) => value !== undefined)
    @IsInt()
    @Min(1)
    @Max(2147483647)
    version?: number;
}