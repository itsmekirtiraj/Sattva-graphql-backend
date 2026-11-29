import { registerEnumType } from '@nestjs/graphql';

export enum DevicePlatform {
    ANDROID = 'android',
    IOS = 'ios',
    WEB = 'web',
}

registerEnumType(DevicePlatform, {
    name: 'DevicePlatform',
});