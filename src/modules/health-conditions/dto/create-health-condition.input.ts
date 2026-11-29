
import { Field, InputType } from '@nestjs/graphql';
import {
    IsNotEmpty,
    IsOptional,
    IsString,
    MaxLength,
} from 'class-validator';

@InputType()
export class CreateHealthConditionInput {
    @Field()
    @IsString()
    @IsNotEmpty()
    @MaxLength(60)
    code!: string;

    @Field()
    @IsString()
    @IsNotEmpty()
    @MaxLength(120)
    name!: string;

    @Field(() => String, { nullable: true })
    @IsOptional()
    @IsString()
    @MaxLength(60)
    category?: string;

    @Field(() => String, { nullable: true })
    @IsOptional()
    @IsString()
    description?: string;
}
