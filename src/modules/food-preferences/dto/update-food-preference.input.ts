import { Field, ID, InputType } from '@nestjs/graphql';
import {
    IsEnum,
    IsNotEmpty,
    IsOptional,
    IsString,
    IsUUID,
    Matches,
    MaxLength,
    ValidateIf,
} from 'class-validator';
import { FoodPreferenceCategory } from '../enums/food-preference-category.enum';

@InputType()
export class UpdateFoodPreferenceInput {
    @Field(() => ID)
    @IsUUID()
    id!: string;

    @Field(() => FoodPreferenceCategory, { nullable: true })
    @ValidateIf((_, value) => value !== undefined)
    @IsEnum(FoodPreferenceCategory)
    category?: FoodPreferenceCategory;

    @Field(() => String, { nullable: true })
    @ValidateIf((_, value) => value !== undefined)
    @IsString()
    @IsNotEmpty()
    @Matches(/\S/, { message: 'Value must not be blank' })
    @MaxLength(150)
    value?: string;

    @Field(() => String, { nullable: true })
    @IsOptional()
    @IsString()
    @MaxLength(20)
    severity?: string | null;

    @Field(() => String, { nullable: true })
    @IsOptional()
    @IsString()
    notes?: string | null;
}