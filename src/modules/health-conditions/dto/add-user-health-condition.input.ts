
import { Field, ID, InputType } from '@nestjs/graphql';
import {
    IsDateString,
    IsOptional,
    IsString,
    IsUUID,
    Matches,
} from 'class-validator';

@InputType()
export class AddUserHealthConditionInput {
    @Field(() => ID)
    @IsUUID()
    healthConditionId!: string;

    @Field(() => String, { nullable: true })
    @IsOptional()
    @IsDateString({ strict: true })
    @Matches(/^\d{4}-\d{2}-\d{2}$/)
    diagnosedAt?: string;

    @Field(() => String, { nullable: true })
    @IsOptional()
    @IsString()
    notes?: string;
}
