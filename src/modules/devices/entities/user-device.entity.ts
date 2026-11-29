import { Field, ID, ObjectType } from '@nestjs/graphql';
import {
    Column,
    CreateDateColumn,
    Entity,
    Index,
    JoinColumn,
    ManyToOne,
    PrimaryGeneratedColumn,
    UpdateDateColumn,
} from 'typeorm';
import { User } from '../../users/entities/user.entity';
import { DevicePlatform } from '../enums/device-platform.enum';
import { DeviceStatus } from '../enums/device-status.enum';

@ObjectType()
@Entity('user_devices')
@Index(['userId', 'deviceId'], { unique: true })
@Index(['fcmToken'], { unique: true })
@Index(['userId', 'status'])
export class UserDevice {
    @Field(() => ID)
    @PrimaryGeneratedColumn('uuid')
    id!: string;

    @Field(() => ID)
    @Column({ name: 'user_id', type: 'uuid' })
    userId!: string;

    @ManyToOne(() => User, { nullable: false })
    @JoinColumn({ name: 'user_id' })
    user!: User;

    @Field()
    @Column({ name: 'device_id', length: 255 })
    deviceId!: string;

    @Field(() => DevicePlatform)
    @Column({
        type: 'enum',
        enum: DevicePlatform,
        enumName: 'device_platform',
    })
    platform!: DevicePlatform;

    @Field(() => String, { nullable: true })
    @Column({ name: 'device_name', type: 'varchar', length: 255, nullable: true })
    deviceName!: string | null;

    @Field(() => String, { nullable: true })
    @Column({ name: 'device_model', type: 'varchar', length: 150, nullable: true })
    deviceModel!: string | null;

    @Field(() => String, { nullable: true })
    @Column({ name: 'os_version', type: 'varchar', length: 50, nullable: true })
    osVersion!: string | null;

    @Field(() => String, { nullable: true })
    @Column({ name: 'app_version', type: 'varchar', length: 50, nullable: true })
    appVersion!: string | null;

    @Column({ name: 'fcm_token', type: 'text', nullable: true })
    fcmToken!: string | null;

    @Field(() => DeviceStatus)
    @Column({
        type: 'enum',
        enum: DeviceStatus,
        enumName: 'device_status',
        default: DeviceStatus.ACTIVE,
    })
    status!: DeviceStatus;

    @Column({ name: 'last_ip_address', type: 'inet', nullable: true })
    lastIpAddress!: string | null;

    @Field(() => Date, { nullable: true })
    @Column({ name: 'last_seen_at', type: 'timestamp', nullable: true })
    lastSeenAt!: Date | null;

    @Field(() => Date, { nullable: true })
    @Column({ name: 'fcm_token_updated_at', type: 'timestamp', nullable: true })
    fcmTokenUpdatedAt!: Date | null;

    @Field()
    @CreateDateColumn({ name: 'created_at', type: 'timestamp' })
    createdAt!: Date;

    @Field()
    @UpdateDateColumn({ name: 'updated_at', type: 'timestamp' })
    updatedAt!: Date;

    @Field(() => Date, { nullable: true })
    @Column({ name: 'revoked_at', type: 'timestamp', nullable: true })
    revokedAt!: Date | null;
}