
import { InputType } from '@nestjs/graphql';
import { VerifyPhoneOtpInput } from './phone-otp.input';

@InputType({
    description: 'Input for verifying a phone change OTP',
})
export class VerifyPhoneChangeOtpInput extends VerifyPhoneOtpInput { }
