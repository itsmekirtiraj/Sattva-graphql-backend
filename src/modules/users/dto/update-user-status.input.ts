
import { Field, ID, InputType } from '@nestjs/graphql';
import { IsEnum, IsUUID } from 'class-validator';
import { AccountStatus } from '../enums/account-status.enum';

@InputType()
export class UpdateUserStatusInput {
    @Field(() => ID)
    @IsUUID()
    userId!: string;

    @Field(() => AccountStatus)
    @IsEnum(AccountStatus)
    status!: AccountStatus;
}
