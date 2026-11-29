import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { User } from '../users/entities/user.entity';
import { UserDevice } from './entities/user-device.entity';
import { DevicesService } from './devices.service';
import { DevicesResolver } from './devices.resolver';

@Module({
    imports: [TypeOrmModule.forFeature([UserDevice, User])],
    providers: [DevicesService, DevicesResolver],
})
export class DevicesModule { }