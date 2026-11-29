
import { Field, ID, InputType } from '@nestjs/graphql';
import {
    IsEnum,
    IsOptional,
    IsString,
    IsUUID,
    MaxLength,
} from 'class-validator';
import { DietType } from '../enums/diet-type.enum';

@InputType()
export class SetDietPreferenceInput {
    @Field(() => ID, { nullable: true })
    @IsOptional()
    @IsUUID()
    id?: string;

    @Field(() => DietType)
    @IsEnum(DietType)
    dietType!: DietType;

    @Field(() => String, { nullable: true })
    @IsOptional()
    @IsString()
    @MaxLength(150)
    otherDescription?: string | null;

    @Field(() => String, { nullable: true })
    @IsOptional()
    @IsString()
    notes?: string | null;
}
