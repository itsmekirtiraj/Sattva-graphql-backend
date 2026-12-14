import { Field, InputType } from '@nestjs/graphql';
import { IsNotEmpty, IsString } from 'class-validator';
import { Trim } from '../../../common/decorators/transform.decorators';

@InputType({ description: 'Input for refreshing an expired access token' })
export class RefreshTokenInput {
  @Field(() => String, { description: 'Valid refresh JWT token' })
  @Trim()
  @IsString()
  @IsNotEmpty()
  refreshToken!: string;
}
