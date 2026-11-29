import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { User } from '../users/entities/user.entity';
import { UserConsent } from './entities/user-consent.entity';
import { ConsentsService } from './consents.service';
import { ConsentsResolver } from './consents.resolver';

@Module({
    imports: [TypeOrmModule.forFeature([UserConsent, User])],
    providers: [ConsentsService, ConsentsResolver],
})
export class ConsentsModule { }