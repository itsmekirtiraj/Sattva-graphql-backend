import { Field, InputType } from '@nestjs/graphql';
import {
    IsEnum,
    IsString,
    IsNotEmpty,
    IsOptional,
    MaxLength,
} from 'class-validator';
import { DevicePlatform } from '../enums/device-platform.enum';

@InputType()
export class RegisterDeviceInput {
    @Field()
    @IsString()
    @IsNotEmpty()
    @MaxLength(255)
    deviceId!: string;

    @Field(() => DevicePlatform)
    @IsEnum(DevicePlatform)
    platform!: DevicePlatform;

    @Field(() => String, { nullable: true })
    @IsOptional()
    @IsString()
    @MaxLength(255)
    deviceName?: string;

    @Field(() => String, { nullable: true })
    @IsOptional()
    @IsString()
    @MaxLength(150)
    deviceModel?: string;

    @Field(() => String, { nullable: true })
    @IsOptional()
    @IsString()
    @MaxLength(50)
    osVersion?: string;

    @Field(() => String, { nullable: true })
    @IsOptional()
    @IsString()
    @MaxLength(50)
    appVersion?: string;

    @Field(() => String, { nullable: true })
    @IsOptional()
    @IsString()
    @IsNotEmpty()
    fcmToken?: string;
}