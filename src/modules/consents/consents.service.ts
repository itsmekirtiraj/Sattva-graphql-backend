import {
    Injectable,
    NotFoundException,
    ForbiddenException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { UserConsent } from './entities/user-consent.entity';
import { GrantConsentInput } from './dto/grant-consent.input';
import { PaginationArgs } from '../../common/pagination/pagination.args';
import { User } from '../users/entities/user.entity';
import { AccountStatus } from '../users/enums/account-status.enum';

@Injectable()
export class ConsentsService {
    constructor(
        @InjectRepository(UserConsent)
        private readonly consentRepository: Repository<UserConsent>,

        @InjectRepository(User)
        private readonly userRepository: Repository<User>,
    ) { }

    private async checkActiveUser(userId: string) {
        const user = await this.userRepository.findOne({
            where: { id: userId, status: AccountStatus.ACTIVE },
        });

        if (!user) {
            throw new ForbiddenException('Active account required');
        }
    }

    async myConsents(userId: string, pagination: PaginationArgs) {
        await this.checkActiveUser(userId);
        return this.userConsents(userId, pagination);
    }

    async userConsents(userId: string, pagination: PaginationArgs) {
        const { limit, offset } = pagination;

        const [items, total] = await this.consentRepository.findAndCount({
            where: { userId },
            order: { createdAt: 'DESC' },
            take: limit,
            skip: offset,
        });

        return {
            items,
            total,
            hasMore: offset + items.length < total,
        };
    }

    async grantConsent(userId: string, input: GrantConsentInput) {
        await this.checkActiveUser(userId);

        const consent = this.consentRepository.create({
            userId,
            consentType: input.consentType,
            policyVersion: input.policyVersion,
            granted: true,
            grantedAt: new Date(),
            withdrawnAt: null,
        });

        return this.consentRepository.save(consent);
    }

    async withdrawConsent(userId: string, id: string) {
        await this.checkActiveUser(userId);

        const consent = await this.consentRepository.findOne({
            where: { id, userId },
        });

        if (!consent) {
            throw new NotFoundException('Consent not found');
        }

        if (!consent.granted) {
            return consent;
        }

        consent.granted = false;
        consent.withdrawnAt = new Date();

        return this.consentRepository.save(consent);
    }
}