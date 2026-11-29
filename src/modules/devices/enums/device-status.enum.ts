import { registerEnumType } from '@nestjs/graphql';

export enum DeviceStatus {
    ACTIVE = 'active',
    INACTIVE = 'inactive',
    REVOKED = 'revoked',
}

registerEnumType(DeviceStatus, {
    name: 'DeviceStatus',
});