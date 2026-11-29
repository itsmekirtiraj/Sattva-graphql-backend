
import {
    ConflictException,
    ForbiddenException,
    Injectable,
    NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, QueryFailedError } from 'typeorm';
import { User } from '../users/entities/user.entity';
import { AccountStatus } from '../users/enums/account-status.enum';
import { UserDevice } from './entities/user-device.entity';
import { DeviceStatus } from './enums/device-status.enum';
import { RegisterDeviceInput } from './dto/register-device.input';
import { UpdateDeviceFcmTokenInput } from './dto/update-device-fcm-token.input';

@Injectable()
export class DevicesService {
    constructor(
        @InjectRepository(UserDevice)
        private readonly deviceRepository: Repository<UserDevice>,

        @InjectRepository(User)
        private readonly userRepository: Repository<User>,
    ) { }

    private async checkActiveUser(userId: string): Promise<void> {
        const user = await this.userRepository.findOne({
            where: {
                id: userId,
                status: AccountStatus.ACTIVE,
            },
        });

        if (!user) {
            throw new ForbiddenException('User account is not active');
        }
    }

    private async findOwnedDevice(
        userId: string,
        id: string,
    ): Promise<UserDevice> {
        const device = await this.deviceRepository.findOne({
            where: { id, userId },
        });

        if (!device) {
            throw new NotFoundException('Device not found');
        }

        return device;
    }

    private async saveDevice(device: UserDevice): Promise<UserDevice> {
        try {
            return await this.deviceRepository.save(device);
        } catch (error) {
            if (
                error instanceof QueryFailedError &&
                error.driverError?.code === '23505'
            ) {
                throw new ConflictException(
                    'Device or FCM token already exists',
                );
            }

            throw error;
        }
    }

    async myDevices(
        userId: string,
        limit: number,
        offset: number,
    ) {
        await this.checkActiveUser(userId);

        const [items, total] = await this.deviceRepository.findAndCount({
            where: { userId },
            order: { createdAt: 'DESC', id: 'DESC' },
            take: limit,
            skip: offset,
        });

        return {
            items,
            total,
            hasMore: offset + items.length < total,
        };
    }

    async myDevice(
        userId: string,
        id: string,
    ): Promise<UserDevice> {
        await this.checkActiveUser(userId);

        return this.findOwnedDevice(userId, id);
    }

    async registerDevice(
        userId: string,
        input: RegisterDeviceInput,
    ): Promise<UserDevice> {
        await this.checkActiveUser(userId);

        let device = await this.deviceRepository.findOne({
            where: {
                userId,
                deviceId: input.deviceId,
            },
        });

        const now = new Date();

        if (!device) {
            device = this.deviceRepository.create({
                userId,
                deviceId: input.deviceId,
                platform: input.platform,
            });
        }

        device.platform = input.platform;
        device.status = DeviceStatus.ACTIVE;
        device.lastSeenAt = now;
        device.revokedAt = null;

        if (input.deviceName !== undefined) {
            device.deviceName = input.deviceName;
        }

        if (input.deviceModel !== undefined) {
            device.deviceModel = input.deviceModel;
        }

        if (input.osVersion !== undefined) {
            device.osVersion = input.osVersion;
        }

        if (input.appVersion !== undefined) {
            device.appVersion = input.appVersion;
        }

        if (
            input.fcmToken != null &&
            input.fcmToken !== device.fcmToken
        ) {
            device.fcmToken = input.fcmToken;
            device.fcmTokenUpdatedAt = now;
        }

        return this.saveDevice(device);
    }

    async updateDeviceFcmToken(
        userId: string,
        input: UpdateDeviceFcmTokenInput,
    ): Promise<UserDevice> {
        await this.checkActiveUser(userId);

        const device = await this.findOwnedDevice(userId, input.id);

        if (device.status !== DeviceStatus.ACTIVE) {
            throw new ForbiddenException('Device is not active');
        }

        device.fcmToken = input.fcmToken;
        device.fcmTokenUpdatedAt = new Date();

        return this.saveDevice(device);
    }

    async revokeDevice(
        userId: string,
        id: string,
    ): Promise<UserDevice> {
        await this.checkActiveUser(userId);

        const device = await this.findOwnedDevice(userId, id);

        if (device.status === DeviceStatus.REVOKED) {
            return device;
        }

        const now = new Date();

        device.status = DeviceStatus.REVOKED;
        device.revokedAt = now;
        device.fcmToken = null;
        device.fcmTokenUpdatedAt = now;

        return this.saveDevice(device);
    }
}
