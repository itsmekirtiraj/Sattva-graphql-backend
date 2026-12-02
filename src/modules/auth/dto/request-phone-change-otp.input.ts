
import { InputType } from '@nestjs/graphql';
import { PhoneOtpInput } from './phone-otp.input';

@InputType({
    description: 'Input for requesting a phone change OTP',
})
export class RequestPhoneChangeOtpInput extends PhoneOtpInput { }
