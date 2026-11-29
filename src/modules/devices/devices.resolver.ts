
import { ParseUUIDPipe } from '@nestjs/common';
import {
    Args,
    ID,
    Mutation,
    ObjectType,
    Query,
    Resolver,
} from '@nestjs/graphql';
import {
    CurrentUser,
    AuthenticatedUser,
} from '../../common/decorators/current-user.decorator';
import { PaginationArgs } from '../../common/pagination/pagination.args';
import { Paginated } from '../../common/pagination/paginated.type';
import { DevicesService } from './devices.service';
import { UserDevice } from './entities/user-device.entity';
import { RegisterDeviceInput } from './dto/register-device.input';
import { UpdateDeviceFcmTokenInput } from './dto/update-device-fcm-token.input';

@ObjectType()
class PaginatedUserDevices extends Paginated(UserDevice) { }

@Resolver(() => UserDevice)
export class DevicesResolver {
    constructor(
        private readonly devicesService: DevicesService,
    ) { }

    @Query(() => PaginatedUserDevices)
    myDevices(
        @CurrentUser() user: AuthenticatedUser,
        @Args() pagination: PaginationArgs,
    ) {
        return this.devicesService.myDevices(
            user.id,
            pagination.limit,
            pagination.offset,
        );
    }

    @Query(() => UserDevice)
    myDevice(
        @CurrentUser() user: AuthenticatedUser,
        @Args('id', { type: () => ID }, ParseUUIDPipe)
        id: string,
    ) {
        return this.devicesService.myDevice(user.id, id);
    }

    @Mutation(() => UserDevice)
    registerDevice(
        @CurrentUser() user: AuthenticatedUser,
        @Args('input') input: RegisterDeviceInput,
    ) {
        return this.devicesService.registerDevice(user.id, input);
    }

    @Mutation(() => UserDevice)
    updateDeviceFcmToken(
        @CurrentUser() user: AuthenticatedUser,
        @Args('input') input: UpdateDeviceFcmTokenInput,
    ) {
        return this.devicesService.updateDeviceFcmToken(
            user.id,
            input,
        );
    }

    @Mutation(() => UserDevice)
    revokeDevice(
        @CurrentUser() user: AuthenticatedUser,
        @Args('id', { type: () => ID }, ParseUUIDPipe)
        id: string,
    ) {
        return this.devicesService.revokeDevice(user.id, id);
    }
}
