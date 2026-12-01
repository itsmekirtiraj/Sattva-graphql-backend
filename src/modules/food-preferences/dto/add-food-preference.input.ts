import { Field, InputType } from '@nestjs/graphql';
import {
    IsEnum,
    IsNotEmpty,
    IsOptional,
    IsString,
    Matches,
    MaxLength,
} from 'class-validator';
import { FoodPreferenceCategory } from '../enums/food-preference-category.enum';

@InputType()
export class AddFoodPreferenceInput {
    @Field(() => FoodPreferenceCategory)
    @IsEnum(FoodPreferenceCategory)
    category!: FoodPreferenceCategory;

    @Field()
    @IsString()
    @IsNotEmpty()
    @Matches(/\S/, { message: 'Value must not be blank' })
    @MaxLength(150)
    value!: string;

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