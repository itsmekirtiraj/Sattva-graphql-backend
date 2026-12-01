
import { Field, ID, InputType } from '@nestjs/graphql';
import { IsUUID } from 'class-validator';

@InputType()
export class StartAssessmentInput {
    @Field(() => ID)
    @IsUUID()
    templateId!: string;
}
