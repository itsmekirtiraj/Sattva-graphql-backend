import { Field, ID, InputType, Int } from '@nestjs/graphql';
import {
    IsInt,
    IsNotEmpty,
    IsOptional,
    IsString,
    IsUUID,
    Matches,
    Max,
    MaxLength,
    Min,
    ValidateIf,
} from 'class-validator';

@InputType()
export class UpdateAssessmentTemplateInput {
    @Field(() => ID)
    @IsUUID()
    id!: string;

    @Field(() => String, { nullable: true })
    @ValidateIf((_, value) => value !== undefined)
    @IsString()
    @IsNotEmpty()
    @Matches(/\S/)
    @MaxLength(60)
    code?: string;

    @Field(() => String, { nullable: true })
    @ValidateIf((_, value) => value !== undefined)
    @IsString()
    @IsNotEmpty()
    @Matches(/\S/)
    @MaxLength(150)
    name?: string;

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

    @Field(() => String, { nullable: true })
    @ValidateIf((_, value) => value !== undefined)
    @IsString()
    @IsNotEmpty()
    @Matches(/\S/)
    @MaxLength(20)
    status?: string;
}