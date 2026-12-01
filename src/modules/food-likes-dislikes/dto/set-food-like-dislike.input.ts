import { Field, ID, InputType } from '@nestjs/graphql';
import { IsEnum, IsOptional, IsString, IsUUID } from 'class-validator';

import { FoodPreferenceType } from '../enums/food-preference-type.enum';

@InputType()
export class SetFoodLikeDislikeInput {
    @Field(() => ID)
    @IsUUID()
    foodId!: string;

    @Field(() => FoodPreferenceType)
    @IsEnum(FoodPreferenceType)
    preferenceType!: FoodPreferenceType;

    @Field(() => String, { nullable: true })
    @IsOptional()
    @IsString()
    notes?: string | null;
}