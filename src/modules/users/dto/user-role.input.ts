
import { Field, ID, InputType, Int } from '@nestjs/graphql';
import { IsInt, IsUUID, Max, Min } from 'class-validator';

@InputType()
export class UserRoleInput {
    @Field(() => ID)
    @IsUUID()
    userId!: string;

    @Field(() => Int)
    @IsInt()
    @Min(1)
    @Max(32767)
    roleId!: number;
}
