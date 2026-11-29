import { Field, ID, InputType } from '@nestjs/graphql';
import { IsUUID, IsString, IsNotEmpty } from 'class-validator';

@InputType()
export class UpdateDeviceFcmTokenInput {
    @Field(() => ID)
    @IsUUID()
    id!: string;

    @Field()
    @IsString()
    @IsNotEmpty()
    fcmToken!: string;
}