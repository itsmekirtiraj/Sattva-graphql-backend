
import { Field, ID, InputType } from '@nestjs/graphql';
import {
    IsDateString,
    IsOptional,
    IsString,
    IsUUID,
    Matches,
} from 'class-validator';

@InputType()
export class UpdateUserHealthConditionInput {
    @Field(() => ID)
    @IsUUID()
    id!: string;

    @Field(() => String, { nullable: true })
    @IsOptional()
    @IsDateString({ strict: true })
    @Matches(/^\d{4}-\d{2}-\d{2}$/)
    diagnosedAt?: string | null;

    @Field(() => String, { nullable: true })
    @IsOptional()
    @IsString()
    notes?: string | null;
}
