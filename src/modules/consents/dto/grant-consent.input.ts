import { Field, InputType } from '@nestjs/graphql';
import { IsEnum, IsString, IsNotEmpty, MaxLength } from 'class-validator';
import { ConsentType } from '../enums/consent-type.enum';

@InputType()
export class GrantConsentInput {
    @Field(() => ConsentType)
    @IsEnum(ConsentType)
    consentType!: ConsentType;

    @Field()
    @IsString()
    @IsNotEmpty()
    @MaxLength(50)
    policyVersion!: string;
}