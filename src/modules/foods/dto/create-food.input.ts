import { Field, Float, InputType } from '@nestjs/graphql';
import {
    IsNotEmpty,
    IsNumber,
    IsOptional,
    IsString,
    Matches,
    Max,
    MaxLength,
    Min,
    ValidateIf,
} from 'class-validator';

@InputType()
export class CreateFoodInput {
    @Field()
    @IsString()
    @IsNotEmpty()
    @Matches(/\S/, { message: 'Food code must not be blank' })
    @MaxLength(100)
    foodCode!: string;

    @Field()
    @IsString()
    @IsNotEmpty()
    @Matches(/\S/, { message: 'Food name must not be blank' })
    @MaxLength(200)
    name!: string;

    @Field(() => String, { nullable: true })
    @IsOptional()
    @IsString()
    @MaxLength(100)
    category?: string | null;

    @Field(() => String, { nullable: true })
    @IsOptional()
    @IsString()
    description?: string | null;

    @Field(() => Float, { nullable: true })
    @IsOptional()
    @IsNumber({ maxDecimalPlaces: 2 })
    @Min(0)
    @Max(99999999.99)
    caloriesKcal?: number | null;

    @Field(() => Float, { nullable: true })
    @IsOptional()
    @IsNumber({ maxDecimalPlaces: 2 })
    @Min(0)
    @Max(99999999.99)
    proteinG?: number | null;

    @Field(() => Float, { nullable: true })
    @IsOptional()
    @IsNumber({ maxDecimalPlaces: 2 })
    @Min(0)
    @Max(99999999.99)
    carbohydratesG?: number | null;

    @Field(() => Float, { nullable: true })
    @IsOptional()
    @IsNumber({ maxDecimalPlaces: 2 })
    @Min(0)
    @Max(99999999.99)
    fatG?: number | null;

    @Field(() => Float, { nullable: true })
    @IsOptional()
    @IsNumber({ maxDecimalPlaces: 2 })
    @Min(0)
    @Max(99999999.99)
    fiberG?: number | null;

    @Field(() => Float, { nullable: true })
    @ValidateIf((_, value) => value !== undefined)
    @IsNumber({ maxDecimalPlaces: 2 })
    @Min(0.01)
    @Max(99999999.99)
    nutritionBasisG?: number;
}